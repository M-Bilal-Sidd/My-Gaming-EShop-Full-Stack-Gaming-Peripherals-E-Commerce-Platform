import { useState } from 'react';
import { Trash2, CreditCard } from 'lucide-react';
import { useAppContext } from '../AppContext';

export default function Cart() {
  const { cart, removeFromCart, cartTotal, clearCart, user } = useAppContext();
  const [checkingOut, setCheckingOut] = useState(false);
  const [success, setSuccess] = useState(false);
  const [offlineQueued, setOfflineQueued] = useState(false);

  const handleCheckout = async () => {
    if (!user) return alert('Please login first');
    setCheckingOut(true);
    
    const orderItems = cart.map(item => ({ 
      product_id: item.id, 
      name: item.name, 
      quantity: item.quantity, 
      price: item.price 
    }));

    if (!navigator.onLine) {
      try {
        const pendingStr = localStorage.getItem('pending-offline-orders') || '[]';
        const pendingList = JSON.parse(pendingStr);
        pendingList.push({
          userId: user.id,
          items: orderItems,
          totalAmount: cartTotal,
          created_at: new Date().toISOString()
        });
        localStorage.setItem('pending-offline-orders', JSON.stringify(pendingList));
        setOfflineQueued(true);
        setSuccess(true);
        clearCart();
      } catch (err: any) {
        alert('Offline checkout queuing failed: ' + err.message);
      } finally {
        setCheckingOut(false);
      }
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          items: orderItems,
          totalAmount: cartTotal
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setOfflineQueued(false);
      setSuccess(true);
      clearCart();
    } catch (err: any) {
      // In case fetch fails because server goes down or signal drop
      try {
        const pendingStr = localStorage.getItem('pending-offline-orders') || '[]';
        const pendingList = JSON.parse(pendingStr);
        pendingList.push({
          userId: user.id,
          items: orderItems,
          totalAmount: cartTotal,
          created_at: new Date().toISOString()
        });
        localStorage.setItem('pending-offline-orders', JSON.stringify(pendingList));
        setOfflineQueued(true);
        setSuccess(true);
        clearCart();
      } catch (innerErr) {
        alert('Checkout failed: ' + err.message);
      }
    } finally {
      setCheckingOut(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-in zoom-in duration-500 text-center px-4">
        <div className={`rounded-full p-6 ${offlineQueued ? 'bg-indigo-500/20 text-indigo-400 animate-pulse' : 'bg-green-500/20 text-green-400'}`}>
          <CreditCard className="h-16 w-16" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-white">
          {offlineQueued ? 'Order Saved Offline!' : 'Order Successful!'}
        </h2>
        <p className="mt-2 text-gray-400 max-w-sm mx-auto">
          {offlineQueued 
            ? 'You are currently offline. Your order is safely saved on this device and will be placed automatically as soon as you reconnect!' 
            : 'Thank you for your purchase. Your order was successfully processed.'}
        </p>
        <button 
          onClick={() => {
            setSuccess(false);
            setOfflineQueued(false);
          }}
          className="mt-8 bg-white/10 py-3 px-8 rounded-xl text-sm font-semibold hover:bg-white/20 transition-all border border-white/10"
        >
          View More Products
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-6 text-2xl font-bold text-white tracking-tight">Your Cart</h1>
      
      {cart.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-white/40 backdrop-blur-md">
          Your cart is empty.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div key={item.id} className="flex flex-col sm:flex-row items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
                <img src={item.image_url} alt={item.name} className="h-24 w-full sm:w-32 rounded-xl object-cover border border-white/5 bg-black/20" />
                <div className="flex-1 mt-4 sm:mt-0 text-center sm:text-left">
                  <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                  <p className="text-sm text-white/40 font-mono">${item.price.toFixed(2)} &times; <span className="text-white/60">{item.quantity}</span></p>
                </div>
                <div className="mt-4 sm:mt-0 text-center sm:text-right">
                  <p className="text-indigo-400 font-mono text-xl font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="mt-2 text-xs text-red-500 hover:text-red-400 transition flex items-center justify-center sm:justify-end mx-auto sm:mx-0 font-semibold"
                  >
                    <Trash2 className="h-4 w-4 mr-1"/> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-fit backdrop-blur-md">
            <h3 className="text-lg font-bold text-white mb-6">Order Summary</h3>
            <div className="space-y-4 mb-6 pb-6 border-b border-white/10">
              <div className="flex justify-between text-white/60 text-sm">
                <span>Subtotal</span>
                <span className="font-mono text-white/80">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white/60 text-sm">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-xl text-white mb-8">
              <span>Total</span>
              <span className="text-indigo-400 font-mono">${cartTotal.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full bg-indigo-600 py-3 rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {checkingOut ? 'Processing...' : 'Checkout'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
