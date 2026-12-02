export const SHOP = {
  name: import.meta.env.VITE_SHOP_NAME || 'Mỗi Ngày Market',
  email: import.meta.env.VITE_SHOP_EMAIL || '',
  phone: import.meta.env.VITE_SHOP_PHONE || '',
  address: import.meta.env.VITE_SHOP_ADDRESS || '',
  bankCode: import.meta.env.VITE_BANK_CODE || '',
  bankName: import.meta.env.VITE_BANK_NAME || '',
  bankAccount: import.meta.env.VITE_BANK_ACCOUNT || '',
  bankOwner: import.meta.env.VITE_BANK_OWNER || '',
};
export const transferEnabled = Boolean(SHOP.bankCode && SHOP.bankName && SHOP.bankAccount && SHOP.bankOwner && import.meta.env.VITE_CLOUDINARY_CLOUD_NAME && import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
export const CATEGORIES = [
  { id: 'food', label: 'Thực phẩm & đồ uống', emoji: '🥫' },
  { id: 'household', label: 'Đồ dùng gia đình', emoji: '🏠' },
  { id: 'personal', label: 'Chăm sóc cá nhân', emoji: '🧴' },
  { id: 'essentials', label: 'Hàng thiết yếu', emoji: '🧺' },
  { id: 'combo', label: 'Combo tiết kiệm', emoji: '📦' },
  { id: 'other', label: 'Khác', emoji: '🛍️' },
];
