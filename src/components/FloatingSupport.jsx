import { SHOP } from '../config/shop';
import { Mail, Phone } from 'lucide-react';
export default function FloatingSupport() {
  if (!SHOP.email && !SHOP.phone) return null;
  return <a href={SHOP.phone ? `tel:${SHOP.phone}` : `mailto:${SHOP.email}`} className="fixed bottom-5 right-5 z-30 bg-teal-700 text-white rounded-full p-4 shadow-lg" aria-label="Liên hệ cửa hàng">{SHOP.phone ? <Phone size={22}/> : <Mail size={22}/>}</a>;
}
