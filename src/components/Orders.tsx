import { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import { Order } from '../types';
import { useAppContext } from '../AppContext';

export default function Orders() {
  const { user } = useAppContext();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    const loadOrders = (apiOrders: Order[] = []) => {
      const pendingStr = localStorage.getItem('pending-offline-orders') || '[]';
      const pendingList = JSON.parse(pendingStr).filter((o: any) => o.userId === user.id);
      
      const mappedPending = pendingList.map((item: any, idx: number) => ({
        id: -999 - idx, // unique dynamic negative ID to distinguish from database orders
        user_id: item.userId,
        total_amount: item.totalAmount,
        created_at: item.created_at,
        status: 'Offline - Queued to Sync',
        items: item.items.map((it: any, itIdx: number) => ({
          id: -99900 - idx * 10 - itIdx,
          order_id: -999 - idx,
          product_id: it.product_id,
          name: it.name,
          quantity: it.quantity,
          price: it.price
        }))
      }));

      setOrders([...mappedPending, ...apiOrders]);
      setLoading(false);
    };

    fetch(`/api/orders?userId=${user.id}`)
      .then(r => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(data => {
        loadOrders(data);
      })
      .catch(() => {
        // If offline / network error, load local offline-queued orders only
        loadOrders([]);
      });
  }, [user]);

  if (loading) return <div className="text-gray-400">Loading orders...</div>;

  return (
    <div className="animate-in fade-in duration-300">
      <h1 className="mb-6 text-2xl font-bold text-white tracking-tight">Order History</h1>
      
      {orders.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center text-white/40 backdrop-blur-md">
          You haven't placed any orders yet.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md overflow-hidden">
              <div className="bg-white/5 border-b border-white/10 p-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-500/20 text-indigo-400 p-3 rounded-xl border border-indigo-500/30">
                    <Package className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-lg leading-none">
                        {order.id < 0 ? 'Offline Order' : `Order #${order.id}`}
                      </h3>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${
                        order.status === 'Offline - Queued to Sync' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 animate-pulse' :
                        (order.status || 'Pending') === 'Delivered' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                        (order.status || 'Pending') === 'Shipped' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                        'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                      }`}>
                        {order.status || 'Pending'}
                      </span>
                    </div>
                    <p className="text-xs text-white/40 font-mono">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="sm:text-right">
                  <p className="text-indigo-400 font-mono text-xl font-bold">${order.total_amount.toFixed(2)}</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {order.items?.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-sm text-white/60">
                    <span className="font-mono">{item.quantity}x <span className="font-sans ml-2 text-white/80">{item.name}</span></span>
                    <span className="font-mono text-white/80">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
