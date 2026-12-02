const STATUS = {
  pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận',
  shipping: 'Đang giao hàng', done: 'Hoàn thành', cancelled: 'Đã hủy',
};

const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
export const money = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? vnd.format(value) : 'Chưa xác định';
export function invoiceDate(value) {
  if (!value) return 'Chưa xác định';
  try {
    const date = typeof value.toDate === 'function' ? value.toDate() :
      typeof value.seconds === 'number' ? new Date(value.seconds * 1000) : new Date(value);
    return Number.isNaN(date.getTime()) ? 'Chưa xác định' : date.toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'});
  } catch { return 'Chưa xác định'; }
}

export function invoiceData(order) {
  const fee = order.shippingFee;
  const knownFee = typeof fee === 'number' && Number.isFinite(fee) && fee >= 0;
  const total = typeof order.total === 'number' && Number.isFinite(order.total) && order.total >= 0 ? order.total : null;
  return {
    id: order.orderId || order.id || '—',
    status: Object.hasOwn(STATUS, order.status) ? STATUS[order.status] : 'Chưa xác định',
    cancelled: order.status === 'cancelled',
    created: invoiceDate(order.createdAt),
    items: Array.isArray(order.items) ? order.items : [],
    subtotal: total,
    fee: knownFee ? fee : null,
    grandTotal: total !== null && knownFee ? total + fee : null,
  };
}
