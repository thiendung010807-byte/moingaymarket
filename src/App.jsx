import { SHOP } from './config/shop';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import Home from './pages/Home';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';
import CartSidebar from './components/CartSidebar';
import FloatingSupport from './components/FloatingSupport';
import MyOrders from './pages/MyOrders';

// 1. IMPORT COMPONENT BAY
import FlyingCartAnimation from './components/FlyingCartAnimation';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen shop-shell text-gray-900 font-sans relative min-w-0">
          <Navbar />
          <CartSidebar />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard /></ProtectedRoute>} />
            </Routes>
          </main>
          
          <footer className="border-t border-slate-200 bg-white mt-6"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap gap-6 justify-between text-sm text-slate-500"><div><div className="flex items-center gap-2 font-bold text-lg text-teal-800"><img src="/brand.svg" alt="" className="w-8 h-8"/>{SHOP.name}</div><p className="mt-2">Mua sắm cho cuộc sống hằng ngày.</p></div><div><p className="font-semibold text-slate-700 mb-2">Hỗ trợ khách hàng</p>{SHOP.phone && <p><a href={`tel:${SHOP.phone}`}>{SHOP.phone}</a></p>}{SHOP.email && <p><a href={`mailto:${SHOP.email}`}>{SHOP.email}</a></p>}<p>Tra cứu trạng thái tại mục Đơn hàng.</p></div><p className="self-end">© {new Date().getFullYear()} {SHOP.name}</p></div></footer>
          <FloatingSupport />

          {/* 2. NHÚNG VÀO ĐÂY ĐỂ NÓ LUÔN ĐƯỢC RENDER */}
          <FlyingCartAnimation />

          <Toaster 
            position="top-center"
            toastOptions={{
              className: 'font-sans font-medium text-slate-800 rounded-2xl shadow-soft border border-slate-100',
              duration: 4000,
              style: {
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                padding: '16px 24px',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }} 
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;