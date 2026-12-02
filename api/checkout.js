import { randomUUID } from 'node:crypto';
import admin from 'firebase-admin';

// 1. KHỞI TẠO FIREBASE ADMIN SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY 
        ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') 
        : undefined,
    })
  });
}

const db = admin.firestore();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });

  try {
    let identity;
    try { identity = await admin.auth().verifyIdToken((req.headers.authorization || '').replace(/^Bearer /, '')); }
    catch { return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập lại.' }); }
    const { items, customerInfo } = req.body || {};
    if (!customerInfo || typeof customerInfo.customerName !== 'string' || !customerInfo.customerName.trim() || typeof customerInfo.address !== 'string' || !customerInfo.address.trim() || !/^(?:\+84|84|0)[35789]\d{8}$/.test(customerInfo.phone || '') || !['COD', 'Chuyển khoản'].includes(customerInfo.paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Thông tin giao hàng không hợp lệ.' });
    }
    if (customerInfo.paymentMethod === 'Chuyển khoản' && (!process.env.VITE_BANK_CODE || !process.env.VITE_BANK_NAME || !process.env.VITE_BANK_ACCOUNT || !process.env.VITE_BANK_OWNER || !process.env.VITE_CLOUDINARY_CLOUD_NAME || !process.env.VITE_CLOUDINARY_UPLOAD_PRESET || typeof customerInfo.proofLink !== 'string' || !customerInfo.proofLink.startsWith(`https://res.cloudinary.com/${process.env.VITE_CLOUDINARY_CLOUD_NAME}/`))) {
      return res.status(400).json({ success: false, message: 'Chuyển khoản chưa được cấu hình hoặc thiếu ảnh chứng từ.' });
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
      return res.status(400).json({ success: false, message: 'Giỏ hàng đang trống!' });
    }

    // 2. TÍNH LẠI GIÁ TIỀN CHUẨN XÁC
    let totalAmount = 0;
    const validItems = [];

    for (const item of items) {
      if (!item || typeof item.productId !== 'string' || !item.productId || item.productId.includes('/') || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 999) return res.status(400).json({success:false, message:'Sản phẩm hoặc số lượng không hợp lệ.'});
      const productRef = db.collection('products').doc(item.productId);
      const productSnap = await productRef.get();

      if (!productSnap.exists || productSnap.data().inStock === false || productSnap.data().active === false) {
        return res.status(400).json({ success: false, message: `Sản phẩm đã hết hàng hoặc ngừng bán.` });
      }

      const productData = productSnap.data();
      let itemPrice = Number(productData.price);
      const variants = Array.isArray(productData.variants) ? productData.variants : [];
      if (variants.some(v => typeof v === 'string' && v.trim())) {
        const index = variants.indexOf(item.variant);
        if (index < 0 || !item.variant) return res.status(400).json({success:false, message:'Phân loại sản phẩm không hợp lệ.'});
        itemPrice = Number(productData.variantPrices?.[index]) || itemPrice;
      } else if (item.variant) return res.status(400).json({success:false,message:'Phân loại không hợp lệ.'});
      if (!Number.isFinite(itemPrice) || itemPrice < 0) return res.status(400).json({success:false,message:'Giá sản phẩm không hợp lệ.'});
      totalAmount += itemPrice * item.quantity;
      
      validItems.push({
        productId: item.productId, name: productData.name, variant: item.variant || null, quantity: item.quantity,
        price: itemPrice 
      });
    }

    const orderId = `MN-${randomUUID().slice(0, 8).toUpperCase()}`;

    // 3. LƯU VÀO FIREBASE
    const newOrder = {
      orderId: orderId,
      userId: identity.uid,
      userEmail: identity.email || '',
      customerName: customerInfo.customerName,
      phone: customerInfo.phone,
      address: customerInfo.address,
      shippingFee: 'Xác nhận trước khi giao',
      deliveryTime: customerInfo.deliveryTime || '',
      paymentMethod: customerInfo.paymentMethod,
      notes: customerInfo.notes || '',
      proofLink: customerInfo.paymentMethod === 'Chuyển khoản' ? customerInfo.proofLink : '',
      items: validItems,
      total: totalAmount,
      status: 'pending',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const batch = db.batch();
    batch.set(db.collection('orders').doc(), newOrder);

    // Cập nhật số lượng đã bán (sold)
    for (const item of validItems) {
      batch.update(db.collection('products').doc(item.productId), {
        sold: admin.firestore.FieldValue.increment(item.quantity)
      });
    }

    await batch.commit();

    // ==================================================
    // 4. GÓI DỮ LIỆU VÀ ĐẨY SANG GOOGLE SHEET
    // ==================================================
    const SHEET_URL = process.env.SHOP_SHEET_API_URL;
    const SECRET_TOKEN = process.env.SHOP_SHEET_SECRET_TOKEN;

    if (SHEET_URL && SECRET_TOKEN) {
      // ĐỊNH NGHĨA sheetData Ở ĐÂY ĐỂ TRÁNH LỖI "NOT DEFINED"
      const sheetData = {
        token: SECRET_TOKEN,
        action: "NEW_ORDER", // Đảm bảo bên Google Apps Script của bạn đang đón biến "NEW_ORDER" nhé
        orderId: orderId,
        customerName: customerInfo.customerName,
        phone: `'${customerInfo.phone}`, // Thêm dấu nháy đơn để Google Sheet không làm mất số 0 ở đầu
        address: customerInfo.address,
        shipFee: 'Xác nhận trước khi giao',
        itemsDetail: validItems.map(i => `• ${i.name}${i.variant ? ` (${i.variant})`:''} x${i.quantity}`).join('\n'),
        totalPrice: totalAmount,
        payment: customerInfo.paymentMethod,
        deliveryTime: customerInfo.deliveryTime ? customerInfo.deliveryTime.replace('T', ' ') : '', 
        notes: customerInfo.notes || "Không"
      };

      console.log("====== BẮT ĐẦU GỬI SANG GOOGLE SHEET ======");
      
      try {
        // BẮT BUỘC THÊM 'await' VÀ BỎ '.then().catch()' ĐI
        const resSheet = await fetch(`${SHEET_URL}?t=${Date.now()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(sheetData),
          redirect: 'follow'
        });
        
        const text = await resSheet.text();
        console.log("👉 PHẢN HỒI TỪ GOOGLE SHEET:", text);
      } catch (err) {
        console.error("❌ LỖI GỌI SHEET:", err);
      }
    }

    // 5. TRẢ KẾT QUẢ THÀNH CÔNG VỀ FRONTEND
    return res.status(200).json({ success: true, orderId: orderId });

  } catch (error) {
    console.error("====== LỖI BACKEND CHECKOUT ======");
    console.error(error);
    return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tạo đơn hàng!' });
  }
}