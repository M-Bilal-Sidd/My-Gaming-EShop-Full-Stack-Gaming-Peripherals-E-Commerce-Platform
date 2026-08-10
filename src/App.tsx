/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ShoppingCart, Store, Package, Settings, LogOut, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useAppContext } from './AppContext';
import Auth from './components/Auth';
import Shop from './components/Shop';
import Cart from './components/Cart';
import Orders from './components/Orders';
import Admin from './components/Admin';
import Chatbot from './components/Chatbot';

function MainApp() {
  const { user, setUser, cart, flyItems, removeFlyItem } = useAppContext();
  const [activeTab, setActiveTab] = useState('shop');
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  const syncOfflineOrders = async () => {
    const pendingStr = localStorage.getItem('pending-offline-orders') || '[]';
    const pendingList = JSON.parse(pendingStr);
    if (pendingList.length === 0) return;

    let successCount = 0;
    const remainingPending: any[] = [];

    for (const order of pendingList) {
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: order.userId,
            items: order.items,
            totalAmount: order.totalAmount
          })
        });
        if (res.ok) {
          successCount++;
        } else {
          remainingPending.push(order);
        }
      } catch (err) {
        remainingPending.push(order);
      }
    }

    if (successCount > 0) {
      localStorage.setItem('pending-offline-orders', JSON.stringify(remainingPending));
      // Refresh the active tab if they are currently looking at orders so it force-updates the listing
      if (activeTab === 'orders') {
        setActiveTab('shop');
        setTimeout(() => setActiveTab('orders'), 50);
      }
    }
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineOrders();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Run initial sync check
    if (navigator.onLine) {
      syncOfflineOrders();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [activeTab]);

  if (!user) {
    return <Auth />;
  }

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#05060b] text-white font-sans relative z-0 flex flex-col overflow-x-hidden">
      <div className="fixed top-[-100px] left-[-100px] w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      <div className="fixed bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[150px] pointer-events-none -z-10"></div>

      <nav className="sticky top-0 z-50 border-b border-white/10 bg-white/5 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3 font-bold text-xl tracking-tight text-white">
              <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-xl shadow-[0_0_20px_rgba(99,102,241,0.5)]">E</div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 leading-none">
                <span className="text-sm sm:text-base font-black tracking-tight">ESPORTS<span className="text-indigo-400 font-light">CORE</span></span>
                <div className={`flex items-center gap-1 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-bold border transition-colors ${isOnline ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                  {isOnline ? <Wifi className="w-2 h-2 sm:w-3 sm:h-3" /> : <WifiOff className="w-2 h-2 sm:w-3 sm:h-3" />}
                  <span>{isOnline ? 'ONLINE' : 'OFFLINE MODE'}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-1 sm:space-x-2">
              <button 
                onClick={() => setActiveTab('shop')} 
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${activeTab === 'shop' ? 'bg-white/10 border border-white/10 shadow-lg text-white backdrop-blur-md' : 'text-white/60 hover:text-white border border-transparent'}`}
              >
                <Store className="h-4 w-4" /> <span className="hidden sm:inline">Shop</span>
              </button>
              
              <button 
                id="cart-icon"
                onClick={() => setActiveTab('cart')} 
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${activeTab === 'cart' ? 'bg-white/10 border border-white/10 shadow-lg text-white backdrop-blur-md' : 'text-white/60 hover:text-white border border-transparent'}`}
              >
                <ShoppingCart className="h-4 w-4" /> <span className="hidden sm:inline">Cart</span>
                {cartItemsCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 outline outline-4 outline-[#05060b] text-[10px] font-bold text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]">
                    {cartItemsCount}
                  </span>
                )}
              </button>
              
              <button 
                onClick={() => setActiveTab('orders')} 
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${activeTab === 'orders' ? 'bg-white/10 border border-white/10 shadow-lg text-white backdrop-blur-md' : 'text-white/60 hover:text-white border border-transparent'}`}
              >
                <Package className="h-4 w-4" /> <span className="hidden sm:inline">Orders</span>
              </button>
              
              {user.role === 'admin' && (
                <button 
                  onClick={() => setActiveTab('admin')} 
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${activeTab === 'admin' ? 'bg-white/10 border border-white/10 shadow-lg text-white backdrop-blur-md' : 'text-white/60 hover:text-white border border-transparent'}`}
                >
                  <Settings className="h-4 w-4" /> <span className="hidden sm:inline">Admin</span>
                </button>
              )}
              
              <button 
                onClick={() => setUser(null)}
                className="ml-2 flex items-center gap-2 rounded-xl text-white/60 hover:text-white px-3 py-2 text-sm font-medium transition-all border border-transparent hover:bg-white/5"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 pt-8">
        {activeTab === 'shop' && <Shop />}
        {activeTab === 'cart' && <Cart />}
        {activeTab === 'orders' && <Orders />}
        {activeTab === 'admin' && user.role === 'admin' && <Admin />}
      </main>

      <AnimatePresence>
        {flyItems.map(item => {
          const cartEl = document.getElementById('cart-icon');
          const cartRect = cartEl ? cartEl.getBoundingClientRect() : { top: 20, left: window.innerWidth - 100 };
          return (
            <motion.div
              key={item.id}
              initial={{ 
                x: item.startRect.left,
                y: item.startRect.top,
                width: item.startRect.width,
                height: item.startRect.height,
                opacity: 0.8,
                scale: 1
              }}
              animate={{ 
                x: cartRect.left,
                y: cartRect.top,
                opacity: 0,
                scale: 0.2
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={() => removeFlyItem(item.id)}
              className="fixed z-[100] object-cover rounded-xl shadow-xl pointer-events-none"
            >
              <img src={item.imgUrl} className="w-full h-full object-cover rounded-xl" alt="" />
            </motion.div>
          );
        })}
      </AnimatePresence>

      <Chatbot />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
