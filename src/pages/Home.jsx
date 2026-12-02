import { useState, useEffect, useRef } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Search, ShoppingBag, LayoutGrid, X } from 'lucide-react';
import { CATEGORIES } from '../config/shop';
import Hero from '../components/Hero';
import ProductCardPro from '../components/ProductCardPro';
import SkeletonCard from '../components/SkeletonCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('popular');
  const productsRef = useRef(null);
  useEffect(() => onSnapshot(collection(db, 'products'), snapshot => {
    setProducts(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    setLoading(false); setError(false);
  }, () => { setLoading(false); setError(true); }), []);
  const normalize = value => String(value || '').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g,'d');
  const unavailable = p => p.inStock === false || p.active === false;
  const displayed = products.filter(p => {
    const categories = Array.isArray(p.categories) ? p.categories : [p.category];
    return (filter === 'all' || categories.includes(filter)) && normalize(`${p.name} ${p.description || ''}`).includes(normalize(search.trim()));
  }).sort((a,b) => Number(unavailable(a)) - Number(unavailable(b)) || (sort === 'priceAsc' ? Number(a.price)-Number(b.price) : sort === 'priceDesc' ? Number(b.price)-Number(a.price) : (b.sold || 0)-(a.sold || 0)));
  return <div className="space-y-9 pb-12">
    <Hero onScrollDown={() => productsRef.current?.scrollIntoView({behavior:'smooth'})}/>
    <section ref={productsRef} className="scroll-mt-28" id="products">
      <div className="flex items-end justify-between gap-4 flex-wrap mb-5"><div><p className="shop-eyebrow">KHÁM PHÁ CỬA HÀNG</p><h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Sản phẩm dành cho bạn</h2><p className="text-sm text-slate-500 mt-2">Tìm nhanh theo nhu cầu mua sắm của bạn.</p></div></div>
      <div className="category-strip" aria-label="Danh mục sản phẩm">
        {[{id:'all',label:'Tất cả',emoji:''}, ...CATEGORIES].map(c => <button key={c.id} onClick={()=>setFilter(c.id)} aria-pressed={filter===c.id} className={`category-pill ${filter===c.id?'selected':''}`}><span className="category-icon">{c.emoji || <LayoutGrid size={23}/>}</span><span>{c.label}</span></button>)}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center my-6">
        <div className="relative flex-1 max-w-lg"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm sản phẩm..." aria-label="Tìm sản phẩm" className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-12 pr-12 outline-none focus:ring-2 focus:ring-teal-500"/>{search&&<button onClick={()=>setSearch('')} aria-label="Xóa tìm kiếm" className="absolute right-4 top-1/2 -translate-y-1/2"><X size={18}/></button>}</div>
        <div className="flex items-center justify-between gap-3"><span className="text-xs text-slate-500">{loading?'Đang tải…':`${displayed.length} sản phẩm`}</span><select aria-label="Sắp xếp" value={sort} onChange={e=>setSort(e.target.value)} className="bg-white rounded-xl border border-slate-200 p-3 text-sm"><option value="popular">Phổ biến</option><option value="priceAsc">Giá thấp đến cao</option><option value="priceDesc">Giá cao đến thấp</option></select></div>
      </div>
      {loading ? <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">{Array.from({length:8},(_,i)=><SkeletonCard key={i}/>)}</div> : error ? <div className="shop-empty">Không tải được sản phẩm. Vui lòng kiểm tra kết nối và tải lại trang.</div> : displayed.length===0 ? <div className="shop-empty"><ShoppingBag size={40} className="mx-auto mb-3 text-slate-400"/><p className="font-bold text-slate-700">{search?'Không tìm thấy sản phẩm phù hợp':'Chưa có sản phẩm trong danh mục này'}</p><p className="text-sm mt-2">Hãy thử tìm kiếm hoặc chọn danh mục khác.</p><button className="mt-4 text-teal-700 font-semibold" onClick={()=>{setFilter('all');setSearch('')}}>Xem tất cả</button></div> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">{displayed.map(p=><ProductCardPro key={p.id} product={p}/>)}</div>}
    </section>
  </div>;
}
