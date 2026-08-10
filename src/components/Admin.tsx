import { useState, useEffect } from 'react';
import { Package, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Product, Category } from '../types';

export default function Admin() {
  const [inventory, setInventory] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Category Form
  const [newCatName, setNewCatName] = useState('');
  
  // Product Form
  const [newProd, setNewProd] = useState({
    name: '', category_id: '', description: '', price: '', stock: '', image_url: ''
  });

  const fetchData = async () => {
    fetch('/api/products').then(r => r.json()).then(setInventory);
    fetch('/api/admin/orders').then(r => r.json()).then(setOrders);
    fetch('/api/categories').then(r => r.json()).then(setCategories);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName })
    });
    setNewCatName('');
    fetchData();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newProd,
        category_id: parseInt(newProd.category_id),
        price: parseFloat(newProd.price),
        stock: parseInt(newProd.stock)
      })
    });
    setNewProd({ name: '', category_id: '', description: '', price: '', stock: '', image_url: '' });
    fetchData();
  };

  const handleDeleteProduct = async (id: number) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleUpdateStock = async (id: number, stock: number) => {
    if (stock < 0) return;
    await fetch(`/api/products/${id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock })
    });
    fetchData();
  };

  const handleUpdateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchData();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <h1 className="text-2xl font-bold text-white tracking-tight">Admin Dashboard</h1>

      {/* Inventory Alerts */}
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
          <Package className="text-indigo-400" /> Inventory Management
        </h2>
        {inventory.length === 0 ? (
          <p className="text-white/40">Inventory is empty.</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md max-h-[400px] overflow-y-auto">
            <table className="w-full text-left text-sm text-white/80">
              <thead className="bg-black/20 text-xs uppercase text-white/40 tracking-wider sticky top-0 backdrop-blur-xl">
                <tr>
                  <th className="px-6 py-4 font-semibold">Product Name</th>
                  <th className="px-6 py-4 font-semibold">Stock Total</th>
                  <th className="px-6 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {inventory.map(product => (
                  <tr key={product.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{product.name}</td>
                    <td className="px-6 py-4">
                      <input 
                        type="number" 
                        value={product.stock}
                        onChange={(e) => handleUpdateStock(product.id, parseInt(e.target.value) || 0)}
                        className={`w-24 bg-white/10 border border-white/10 rounded-lg px-3 py-1 font-mono font-bold focus:outline-none focus:border-indigo-500 transition-colors ${product.stock < 10 ? 'text-red-400 border-red-500/30' : 'text-green-400'}`}
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDeleteProduct(product.id)} className="text-red-400 hover:text-red-300 transition-colors p-2 rounded-lg hover:bg-red-500/10" title="Delete Product">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Orders Management */}
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
          <ShoppingCart className="text-indigo-400" /> Orders Management
        </h2>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md max-h-[400px] overflow-y-auto">
          <table className="w-full text-left text-sm text-white/80">
            <thead className="bg-black/20 text-xs uppercase text-white/40 tracking-wider sticky top-0 backdrop-blur-xl">
              <tr>
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Total</th>
                <th className="px-6 py-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium text-white">#{order.id}</td>
                  <td className="px-6 py-4 text-white/60">{order.username}</td>
                  <td className="px-6 py-4 text-indigo-400 font-mono">${order.total_amount.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status || 'Pending'}
                      onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      className={`bg-white/10 border border-white/10 rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-indigo-500 [&>option]:bg-gray-900 ${
                        (order.status || 'Pending') === 'Delivered' ? 'text-green-400' :
                        (order.status || 'Pending') === 'Shipped' ? 'text-blue-400' : 'text-yellow-400'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Add Category Form */}
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
          <h2 className="mb-6 text-lg font-bold text-white flex items-center gap-3">
            <div className="bg-indigo-500/20 p-2 rounded-xl text-indigo-400 border border-indigo-500/30">
              <Plus className="h-5 w-5" />
            </div>
            Add Category
          </h2>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <input
              type="text"
              placeholder="Category Name"
              value={newCatName}
              onChange={e => setNewCatName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm"
              required
            />
            <button className="w-full bg-white/10 py-3 rounded-xl text-sm font-semibold hover:bg-white/20 transition-all border border-white/10 text-white">
              Create Category
            </button>
          </form>
        </section>

        {/* Add Product Form */}
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
          <h2 className="mb-6 text-lg font-bold text-white flex items-center gap-3">
            <div className="bg-indigo-500/20 p-2 rounded-xl text-indigo-400 border border-indigo-500/30">
              <Plus className="h-5 w-5" />
            </div>
            Add Product
          </h2>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <input
              type="text"
              placeholder="Product Name"
              value={newProd.name}
              onChange={e => setNewProd({ ...newProd, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm"
              required
            />
            <select
              value={newProd.category_id}
              onChange={e => setNewProd({ ...newProd, category_id: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm text-white [&>option]:bg-gray-900"
              required
            >
              <option value="" disabled>Select Category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <textarea
              placeholder="Product Description (Markdown supported, use ![img](url) for images)"
              value={newProd.description}
              onChange={e => setNewProd({ ...newProd, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm min-h-[100px]"
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                step="0.01"
                placeholder="Price"
                value={newProd.price}
                onChange={e => setNewProd({ ...newProd, price: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm"
                required
              />
              <input
                type="number"
                placeholder="Initial Stock"
                value={newProd.stock}
                onChange={e => setNewProd({ ...newProd, stock: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm"
                required
              />
            </div>
            <input
              type="url"
              placeholder="Image URL (Optional)"
              value={newProd.image_url}
              onChange={e => setNewProd({ ...newProd, image_url: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md text-sm"
            />
            <button className="w-full bg-indigo-600 py-3 rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all">
              Create Product
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
