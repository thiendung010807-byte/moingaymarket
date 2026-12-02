# Mỗi Ngày Market

Website bán lẻ hàng tiêu dùng (React, Vite, Firebase, Vercel). Tên thương hiệu mặc định có thể thay đổi tại `.env` và `index.html`; logo tại `public/brand.svg`.

## Chạy và triển khai riêng

1. Dùng Node.js 22.12+ (khuyến nghị 22 LTS), chạy `npm ci` rồi `npm run dev`. Trang đặt hàng và cập nhật đơn gọi Vercel Functions; để kiểm thử toàn bộ luồng tại máy dùng `npx vercel dev` sau khi cấu hình dự án Vercel.
2. Tạo **Firebase project mới**, bật Firestore và Authentication > Google. Thêm domain mới vào Authorized domains. Không kết nối lại database, tài khoản admin, tài liệu hoặc dịch vụ của dự án cũ.
3. Sao chép `.env.example` thành `.env.local`, điền cấu hình Firebase mới. Tạo service account riêng; chỉ đặt `FIREBASE_CLIENT_EMAIL` và `FIREBASE_PRIVATE_KEY` trong biến môi trường server. Không commit khóa.
4. Publish `firestore.rules` và `firestore.indexes.json` vào dự án mới (Firebase CLI: `firebase deploy --only firestore --project <project-id>`). Trong Firestore, tạo tài liệu `admins/<email-google-đã-xác-minh>` với trường `role: "admin"` cho mỗi quản trị viên được phép. Đăng nhập Google rồi vào `/admin`.
5. Tạo project Vercel mới, chọn Vite, Build Command `npm run build`, Output Directory `dist`. Thiết lập các biến từ `.env.example` trong Settings > Environment Variables, sau đó deploy. Không sao chép nguyên bộ biến môi trường cũ.
6. Tạo Cloudinary mới và cấu hình upload preset có giới hạn định dạng, kích thước, quota; điền biến tương ứng để tải ảnh. Với chứng từ thanh toán, cần xem lại chính sách bảo mật/lưu ảnh và quyền truy cập trước khi bật chuyển khoản thật (luồng upload gốc sử dụng URL ảnh có thể truy cập bằng link).
7. Thêm sản phẩm thật ở trang quản trị; cửa hàng mới không có sẵn sản phẩm, đơn hàng hay danh sách khách của dự án cũ. Danh mục được khai báo chung trong `src/config/shop.js`.

## Thanh toán và giao hàng

- COD mặc định. Chuyển khoản chỉ xuất hiện khi điền đủ thông tin ngân hàng và Cloudinary. VietQR tính theo tiền hàng trên giỏ, phía server tính lại giá khi tạo đơn. Nên kiểm tra giá và đối soát chứng từ thủ công trước khi xác nhận đơn. Không tự động xác minh giao dịch.
- Khách nhập địa chỉ giao hàng. Phí giao hàng chưa cố định: xác nhận trước khi giao, chưa tính trong tiền hàng. Không công bố mức phí hay địa điểm lấy hàng cũ.
- Hỗ trợ qua số điện thoại hoặc email do chủ shop thiết lập. Không có thông tin liên hệ thì nút hỗ trợ không hiện.
- Google Sheet là tùy chọn: nếu sử dụng, cung cấp Apps Script riêng tương thích `NEW_ORDER` và `UPDATE_STATUS`, cùng token chỉ phía server. Không có cấu hình thì đơn chỉ lưu Firebase.

## Kiểm tra trước khi kinh doanh

Kiểm thử đăng nhập Google, thêm/sửa sản phẩm, ảnh, thanh toán COD, đơn khách, hủy đơn, phân quyền quản trị và kết nối Vercel/Firebase. Đối soát giá, phí giao hàng và chứng từ. Mẫu rules dành cho mô hình dữ liệu này cần kiểm tra bằng Emulator trước khi vận hành. Không có thông tin đăng nhập hoặc môi trường thật đi kèm source.

## Xuất hóa đơn bán hàng

- Quản trị viên: `/admin` → Đơn hàng → Xuất hóa đơn (cột Thanh toán). Khách: `/my-orders` → Xuất hóa đơn trên đơn của chính mình. Dữ liệu lấy từ đơn đã lưu, không lấy giá sản phẩm hiện tại.
- Chọn **In / Lưu PDF** trong bản xem trước, sau đó chọn máy in hoặc Lưu dưới dạng PDF trong hộp thoại của trình duyệt. Khổ A4 mặc định; có thể tắt đầu/chân trang trình duyệt để bản in đẹp hơn. Trên điện thoại, tùy hệ điều hành mà chọn In hoặc lưu PDF qua hộp thoại chia sẻ/in.
- Không cần API, thư viện mới, thay đổi Firestore Rules hoặc Google Apps Script. Các đơn đã lưu trước đó cũng dùng được. `VITE_SHOP_ADDRESS` là biến công khai tùy chọn để hiện địa chỉ cửa hàng trên phiếu.
- Tiền hàng lấy từ đơn lưu tại Firestore; phí giao hàng chưa xác nhận được thể hiện riêng, không tự coi là 0. Đơn hủy được ghi rõ. Không có dữ liệu đối soát thanh toán nên không tự đánh dấu đã trả tiền. Đây là phiếu bán hàng nội bộ, không phải hóa đơn điện tử thuế.
