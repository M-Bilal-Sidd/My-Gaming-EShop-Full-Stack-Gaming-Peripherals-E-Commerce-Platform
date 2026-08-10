import { useState, useEffect, useMemo } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import Markdown from 'react-markdown';
import { Product, Category } from '../types';
import { useAppContext } from '../AppContext';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('default');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { addToCart, triggerFlyToCart } = useAppContext();

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>, product: Product) => {
    e.stopPropagation();
    addToCart(product, 1);
    
    // Find nearest container to get the image element
    const container = e.currentTarget.closest('.group') || e.currentTarget.closest('.z-50');
    const imgElement = container?.querySelector('img');
    const rect = imgElement ? imgElement.getBoundingClientRect() : e.currentTarget.getBoundingClientRect();
    
    triggerFlyToCart(product.image_url, rect);
  };

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(setCategories);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.append('q', search);
    if (category) params.append('category', category);
    
    fetch(`/api/products?${params.toString()}`)
      .then(r => r.json())
      .then(setProducts);
  }, [search, category]);

  const sortedProducts = useMemo(() => {
    let sorted = [...products];
    if (sortOrder === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortOrder === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    }
    return sorted;
  }, [products, sortOrder]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-white">Esports Hardware & Parts</h1>
        
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-4 focus:outline-none focus:border-indigo-500/50 transition-all backdrop-blur-md sm:w-64 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none backdrop-blur-md [&>option]:bg-gray-900"
          >
            <option value="All">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.name}>{category.name}</option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none backdrop-blur-md [&>option]:bg-gray-900"
          >
            <option value="default">Sort by...</option>
            <option value="price-asc">Price (Low to High)</option>
            <option value="price-desc">Price (High to Low)</option>
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortedProducts.map(product => (
          <div key={product.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md flex flex-col group transition-all hover:border-white/20 hover:bg-white/10 cursor-pointer" onClick={() => setSelectedProduct(product)}>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-gradient-to-br from-indigo-900/50 to-slate-800 border border-white/5 relative mb-4 flex items-center justify-center">
              <img src={product.image_url} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              {product.stock < 10 && product.stock > 0 && (
                <div className="absolute top-2 right-2 bg-red-500/20 text-red-400 font-mono font-bold text-[10px] px-2 py-1 rounded border border-red-500/30">
                  {product.stock} left
                </div>
              )}
              {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm z-10 transition-opacity">
                  <span className="bg-red-500/20 text-red-400 font-bold px-3 py-1 rounded border border-red-500/30 tracking-tight">Out of Stock</span>
                </div>
              )}
            </div>
            
            <div className="flex flex-1 flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 mb-1">{product.category_name}</span>
              <h3 className="font-bold text-lg mb-1 leading-tight">{product.name}</h3>
              <p className="text-white/40 text-xs mb-4 line-clamp-2">{product.description || "High performance esports gear"}</p>
              
              <div className="mt-auto flex items-center justify-between mb-4">
                <span className="text-indigo-400 font-mono text-xl font-bold">${product.price.toFixed(2)}</span>
                <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/30 font-mono">Stock: {product.stock}</span>
              </div>
              
              <button
                onClick={(e) => handleAddToCart(e, product)}
                disabled={product.stock === 0}
                className="w-full bg-white/10 py-2 rounded-lg text-sm font-semibold hover:bg-white/20 transition-all border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-white/90 hover:text-white"
              >
                <ShoppingCart className="h-4 w-4" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <div className="col-span-full py-12 text-center text-white/40">
            No products found matching your search.
          </div>
        )}
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" onClick={() => setSelectedProduct(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          <div 
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0a0c10] border border-white/10 rounded-2xl shadow-2xl flex flex-col md:flex-row animate-in zoom-in duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/40 text-white/60 hover:text-white hover:bg-black/60 backdrop-blur-md transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-full md:w-1/2 min-h-[300px] md:min-h-full bg-gradient-to-br from-indigo-900/50 to-slate-800 flex items-center justify-center sticky top-0">
              <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full h-full object-cover" />
            </div>
            <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2">{selectedProduct.category_name}</span>
              <h2 className="text-3xl font-bold text-white mb-2 leading-tight">{selectedProduct.name}</h2>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-indigo-400 font-mono text-3xl font-bold">${selectedProduct.price.toFixed(2)}</span>
                <span className="text-[12px] bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/30 font-mono font-bold">Stock: {selectedProduct.stock}</span>
              </div>
              
              <div className="prose prose-invert prose-sm md:prose-base flex-1 mb-8">
                <Markdown>{selectedProduct.description || "No description provided."}</Markdown>
              </div>

              <div className="mt-auto pt-4 border-t border-white/10">
                <button
                  onClick={(e) => handleAddToCart(e, selectedProduct)}
                  disabled={selectedProduct.stock === 0}
                  className="w-full bg-indigo-600 py-3 rounded-xl text-base font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-white"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {selectedProduct.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
