
import React, { useState } from 'react';
import { ShoppingBag, Plus, Star, Search, X, Check, Package, Calendar, Tag } from 'lucide-react';
import { Page, Product } from '../types';
import { MOCK_PRODUCTS } from '../constants';

interface ShopPageProps {
  setPage: (page: Page) => void;
  onAddToCart: (product: Product) => void;
  onOpenCart: () => void;
  cartCount: number;
}

const ShopPage: React.FC<ShopPageProps> = ({ setPage, onAddToCart, onOpenCart, cartCount }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // Categories including Subscriptions
  const categories = ['الكل', 'طعام', 'عناية', 'أدوية', 'اكسسوارات', 'اشتراكات'];

  // Filter logic
  const filteredProducts = MOCK_PRODUCTS.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'الكل' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddToCart = (product: Product) => {
    onAddToCart(product);
    setJustAdded(product.id);
    setTimeout(() => setJustAdded(null), 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-24 pb-12 transition-colors duration-300">
      
      {/* Floating Cart Button (Uses the main App drawer) */}
      {cartCount > 0 && (
          <div 
            onClick={onOpenCart}
            className="fixed bottom-8 left-8 z-40 bg-gray-900 dark:bg-emerald-600 text-white p-4 rounded-full shadow-2xl animate-fade-in flex items-center gap-3 cursor-pointer hover:scale-105 transition-transform border-4 border-white dark:border-slate-900 group"
          >
              <div className="relative">
                  <ShoppingBag size={24} className="group-hover:animate-bounce"/>
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-gray-900 dark:border-emerald-600">
                      {cartCount}
                  </span>
              </div>
          </div>
      )}

      {/* Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="bg-gray-900 dark:bg-slate-800 rounded-[2.5rem] p-8 md:p-16 text-white relative overflow-hidden text-center md:text-right border border-gray-800 dark:border-slate-700 shadow-2xl">
            <div className="relative z-10 max-w-2xl">
                <span className="text-orange-400 font-bold tracking-widest uppercase text-sm mb-2 block">متجر البيطار</span>
                <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight text-white">دلع حيوانك <br/> بأفضل المنتجات</h1>
                <p className="text-gray-400 text-lg mb-8">أكل، ألعاب، فيتامينات، واشتراكات شهرية توفر عليك.</p>
                <button 
                    onClick={() => setSelectedCategory('اشتراكات')}
                    className="bg-white text-gray-900 px-8 py-3 rounded-full font-bold hover:bg-orange-400 hover:text-white transition-colors shadow-lg"
                >
                    تصفح العروض
                </button>
            </div>
            {/* Abstract Shapes */}
            <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
                <div className="absolute top-10 left-10 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                <div className="absolute bottom-10 right-10 w-64 h-64 bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
            </div>
            <img src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=500" className="hidden md:block absolute -bottom-10 -left-10 w-80 h-80 object-cover rotate-12 rounded-3xl border-4 border-gray-800 dark:border-slate-700" alt="Dog with toy" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Search & Categories Toolbar */}
        <div className="flex flex-col md:flex-row gap-6 mb-8 items-center justify-between sticky top-24 z-30 py-2 bg-gray-50/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl">
           {/* Search Bar */}
           <div className="relative w-full md:max-w-md group">
              <input 
                type="text" 
                placeholder="بتدور على ايه؟ (أكل، أدوية...)" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl py-3 pr-12 pl-4 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold text-gray-700 dark:text-white placeholder-gray-400 shadow-sm"
              />
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
              {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors">
                      <X size={16} />
                  </button>
              )}
           </div>

           {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide w-full md:w-auto">
                {categories.map((cat) => (
                    <button 
                        key={cat} 
                        onClick={() => setSelectedCategory(cat)}
                        className={`whitespace-nowrap px-5 py-2.5 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${
                            selectedCategory === cat 
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                            : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-100 dark:border-slate-700'
                        }`}
                    >
                        {cat === 'اشتراكات' && <Package size={14} />}
                        {cat}
                    </button>
                ))}
            </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                    <div key={product.id} className="group bg-white dark:bg-slate-800 rounded-[2rem] p-4 shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-2xl hover:border-emerald-100 dark:hover:border-emerald-900/50 transition-all duration-500 flex flex-col h-full hover:-translate-y-1">
                        
                        {/* Image Container */}
                        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100 dark:bg-slate-700 mb-4">
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            
                            {/* Tags */}
                            <div className="absolute top-3 left-3 flex flex-col gap-1">
                                {product.oldPrice && (
                                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-md flex items-center gap-1">
                                        <Tag size={10} /> خصم
                                    </span>
                                )}
                                {product.badge && (
                                    <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-md">
                                        {product.badge}
                                    </span>
                                )}
                            </div>

                            {/* Overlay Button */}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none"></div>
                        </div>
                        
                        {/* Info */}
                        <div className="flex-1 flex flex-col">
                            <div className="mb-2">
                                <div className="flex items-center gap-1 mb-1">
                                    <Star className="w-3 h-3 text-orange-400 fill-current" />
                                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{product.rating}</span>
                                </div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-relaxed line-clamp-2 h-10 mb-1">{product.name}</h3>
                                <p className="text-xs text-gray-400">{product.category}</p>
                            </div>
                            
                            <div className="mt-auto pt-3 border-t border-gray-50 dark:border-slate-700/50 flex items-center justify-between gap-2">
                                <div className="flex flex-col">
                                    {product.oldPrice && <span className="text-xs text-gray-400 line-through decoration-red-400">{product.oldPrice} ج.م</span>}
                                    <span className="text-lg font-black text-gray-900 dark:text-white">{product.price} <span className="text-xs font-bold text-emerald-600">ج.م</span></span>
                                </div>
                                
                                <button 
                                    onClick={() => handleAddToCart(product)}
                                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 ${
                                        justAdded === product.id 
                                        ? 'bg-emerald-500 text-white' 
                                        : 'bg-gray-900 dark:bg-emerald-600 text-white hover:bg-emerald-600 dark:hover:bg-emerald-500'
                                    }`}
                                >
                                    {justAdded === product.id ? <Check size={20} /> : <Plus size={20} />}
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                    <div className="bg-gray-100 dark:bg-slate-800 p-6 rounded-full mb-4">
                        <ShoppingBag className="h-12 w-12 text-gray-300 dark:text-slate-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">مفيش منتجات</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">جرب تدور على حاجة تانية أو غير التصنيف</p>
                    <button 
                        onClick={() => {setSearchQuery(''); setSelectedCategory('الكل');}}
                        className="mt-6 text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                        مسح الفلاتر
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
