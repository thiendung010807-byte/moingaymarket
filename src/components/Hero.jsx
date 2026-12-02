import { ArrowRight, Package, Truck, ShoppingBag } from 'lucide-react';
import { SHOP } from '../config/shop';

export default function Hero({ onScrollDown }) {
  return <section aria-label="Giới thiệu cửa hàng" className="shop-hero">
    <div className="hero-copy">
      <span className="hero-kicker"><span className="hero-dot"/> CỬA HÀNG TIÊU DÙNG</span>
      <h1>Mua sắm tiện lợi.<br/><span>Đủ đầy mỗi ngày.</span></h1>
      <p>Từ những món đồ thiết yếu đến sản phẩm chăm sóc bản thân, tìm những gì bạn cần cho cuộc sống hằng ngày tại {SHOP.name}.</p>
      <button onClick={onScrollDown} className="hero-cta">Khám phá sản phẩm <ArrowRight size={19}/></button>
      <div className="hero-features"><span><Package size={17}/> Nhiều lựa chọn</span><span><Truck size={17}/> Giao tận nơi</span></div>
    </div>
    <div className="hero-art" aria-hidden="true">
      <div className="hero-orbit"/><div className="hero-orbit second"/>
      <div className="hero-art-label">EVERYDAY<br/>ESSENTIALS</div>
      <svg viewBox="0 0 420 335" fill="none" className="hero-illustration">
        <ellipse cx="220" cy="302" rx="144" ry="18" fill="#123f38" opacity=".14"/>
        <g transform="rotate(-13 108 138)"><rect x="60" y="75" width="95" height="154" rx="15" fill="#e2a46a"/><rect x="72" y="88" width="71" height="100" rx="9" fill="#fff1d7"/><circle cx="107" cy="136" r="22" fill="#e2a46a"/><path d="M97 136l8 8 15-18" stroke="#fff1d7" strokeWidth="5" strokeLinecap="round"/><path d="M83 174h49" stroke="#a56a3c" strokeWidth="4" strokeLinecap="round"/></g>
        <g transform="rotate(10 292 117)"><rect x="274" y="35" width="42" height="31" rx="5" fill="#173e37"/><rect x="259" y="63" width="72" height="160" rx="26" fill="#83bbab"/><rect x="267" y="101" width="56" height="79" rx="8" fill="#eff8e9"/><path d="M295 120c-11 14-15 19-15 27a15 15 0 0 0 30 0c0-8-4-13-15-27Z" fill="#4a8b79"/></g>
        <g transform="rotate(-5 204 135)"><rect x="157" y="29" width="91" height="203" rx="12" fill="#faf6e9"/><path d="M157 52h91v24h-91z" fill="#f2c76d"/><rect x="169" y="90" width="67" height="79" rx="12" fill="#dce9cd"/><path d="M202 151c-22-19-24-37-8-41 8-2 13 3 15 10 8-9 20-8 23 2 3 13-12 24-30 29Z" fill="#7a9f64"/><path d="M175 184h52m-43 9h34" stroke="#9da58b" strokeWidth="4" strokeLinecap="round"/></g>
        <path d="M78 179h274l-27 102a16 16 0 0 1-15 12H120a16 16 0 0 1-15-12Z" fill="#d59550"/><path d="M96 197h238l-22 82H119Z" fill="#eab979"/><path d="M137 196l13 80m33-80 5 80m34-80-4 80m41-80-13 80m42-80-21 80" stroke="#b77738" strokeWidth="7" opacity=".5"/><rect x="65" y="170" width="298" height="25" rx="12" fill="#f3cd92"/><path d="M135 170c7-85 151-85 158 0" stroke="#b97a3d" strokeWidth="12" strokeLinecap="round"/><path d="M135 170c7-85 151-85 158 0" stroke="#efc18c" strokeWidth="6" strokeLinecap="round"/>
      </svg><div className="hero-art-chip"><ShoppingBag size={19}/> Chọn món bạn cần</div>
    </div>
  </section>;
}
