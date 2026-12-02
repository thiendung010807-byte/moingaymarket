import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SHOP } from '../config/shop';
import { invoiceData, money } from '../utils/invoice';
import './invoice.css';

function InvoiceDialog({ order, onClose }) {
  const dialog = useRef(null);
  const data = invoiceData(order);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => { if (node.open) node.close(); };
  }, []);

  function printInvoice() {
    const previousTitle = document.title;
    document.title = `Hoa-don-${String(data.id).replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    try { window.print(); }
    finally { document.title = previousTitle; }
  }

  return createPortal(
    <dialog ref={dialog} className="invoice-dialog" aria-label="Xem hóa đơn bán hàng" onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="invoice-toolbar">
        <div><strong>Xem trước hóa đơn</strong><small>In hoặc chọn Lưu dưới dạng PDF trong hộp thoại in.</small></div>
        <button type="button" className="invoice-print" onClick={printInvoice}>In / Lưu PDF</button>
        <button type="button" className="invoice-close" onClick={onClose} aria-label="Đóng hóa đơn">✕</button>
      </div>
      <article className="invoice-paper">
        <header className="invoice-head">
          <div className="invoice-brand"><img src="/brand.svg" alt=""/><div><h2>{SHOP.name}</h2><p>{SHOP.address}</p>{SHOP.phone && <p>Điện thoại: {SHOP.phone}</p>}{SHOP.email && <p>Email: {SHOP.email}</p>}</div></div>
          <div className="invoice-ident"><h1>HÓA ĐƠN BÁN HÀNG</h1><p>Mã đơn: <strong>{data.id}</strong></p><p>Ngày đặt: {data.created}</p><span className={'invoice-status' + (data.cancelled ? ' invoice-cancelled' : '')}>{data.status}</span></div>
        </header>
        {data.cancelled && <div className="invoice-alert"><strong>ĐƠN HÀNG ĐÃ HỦY</strong><p>Không có giá trị yêu cầu thanh toán.{order.cancelReason ? ` Lý do: ${order.cancelReason}` : ''}</p></div>}
        <section className="invoice-customer">
          <div><h3>KHÁCH HÀNG</h3><strong>{order.customerName || '—'}</strong><p>SĐT: {order.phone || '—'}</p><p>Địa chỉ: {order.address || '—'}</p></div>
          <div><h3>THANH TOÁN & GIAO HÀNG</h3><p>Phương thức: {order.paymentMethod || '—'}</p><p>Thời gian nhận: {order.deliveryTime ? String(order.deliveryTime).replace('T', ' ') : 'Chưa xác định'}</p><p>Thanh toán: Chưa có dữ liệu đối soát</p></div>
        </section>
        <table className="invoice-table">
          <colgroup><col style={{width:'8%'}}/><col style={{width:'40%'}}/><col style={{width:'10%'}}/><col style={{width:'20%'}}/><col style={{width:'22%'}}/></colgroup>
          <thead><tr><th>STT</th><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
          <tbody>{data.items.map((item,index) => <tr key={index}><td>{index+1}</td><td><strong>{item.name || '—'}</strong>{item.variant && <small>Phân loại: {item.variant}</small>}</td><td>{item.quantity ?? '—'}</td><td>{money(item.price)}</td><td>{money(typeof item.price === 'number' && typeof item.quantity === 'number' ? item.price * item.quantity : null)}</td></tr>)}
            {data.items.length === 0 && <tr><td colSpan={5}>Không có dữ liệu sản phẩm.</td></tr>}
          </tbody>
        </table>
        <section className="invoice-summary">
          <div><span>Tiền hàng</span><strong>{money(data.subtotal)}</strong></div>
          <div><span>Phí giao hàng</span><strong>{data.fee === null ? 'Chờ xác nhận' : money(data.fee)}</strong></div>
          <div className="invoice-total"><span>{data.cancelled ? 'Giá trị đơn đã hủy' : data.grandTotal === null ? 'Tiền hàng (chưa gồm phí giao hàng)' : 'Tổng giá trị đơn'}</span><strong>{money(data.grandTotal ?? data.subtotal)}</strong></div>
          {data.fee === null && <small>Tổng tiền cuối cùng chưa xác định do phí giao hàng chưa được xác nhận.</small>}
        </section>
        {order.notes && <section className="invoice-notes"><h3>GHI CHÚ</h3><p>{order.notes}</p></section>}
        <footer className="invoice-footer"><strong>Cảm ơn bạn đã mua sắm tại {SHOP.name}!</strong><p>Phiếu bán hàng nội bộ, không thay thế hóa đơn điện tử theo quy định thuế và không xác nhận đã thanh toán.</p></footer>
      </article>
    </dialog>, document.body);
}

export default function InvoiceButton({ order }) {
  const [open, setOpen] = useState(false);
  return <><button type="button" className="invoice-trigger" onClick={() => setOpen(true)}><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4"/></svg>Xuất hóa đơn</button>{open && <InvoiceDialog order={order} onClose={() => setOpen(false)}/>}</>;
}
