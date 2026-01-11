
import React, { useState } from 'react';
import { X, Minus, Plus, ShoppingBag, Trash2, CreditCard, CheckCircle } from 'lucide-react';
import { CartItem, Order } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemove: (id: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onClearCart: () => void;
  onAddOrder: (order: Order) => void; 
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, items, onRemove, onUpdateQuantity, onClearCart, onAddOrder }) => {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'processing' | 'success'>('form');

  const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    setIsCheckingOut(true);
    setCheckoutStep('processing');
    
    // إنشاء كائن الطلب الفعلي
    const newOrder: Order = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('ar-EG'),
        status: 'processing',
        items: items.map(i => i.name),
        total: total
    };

    onAddOrder(newOrder);

    // محاكاة عملية الدفع
    setTimeout(() => {
        setCheckoutStep('success');
        setTimeout(() => {
            onClearCart();
            setIsCheckingOut(false);
            setCheckoutStep('form');
            onClose();
        }, 2000);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={onClose}
      ></div>
      <div className="fixed top-0 left-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-900 z-[60] shadow-2xl animate-fade-in flex flex-col border-r border-gray-100 dark:border-slate-800 transition-colors duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between bg-gray-50/50 dark:bg-slate-900">
          <div className="flex items-center gap-3">
             <ShoppingBag className="text-gray-900 dark:text-white" />
             <h2 className="text-xl font-black text-gray-900 dark:text-white">سلة المشتريات</h2>
             <span className="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{items.length}</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors text-gray-500 dark:text-gray-400">
             <X size={20} />
          </button>
        </div>

        {/* Content Area */}
        {checkoutStep === 'processing' ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
                <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">جاري معالجة الطلب...</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">برجاء الانتظار، جاري التواصل مع البنك</p>
            </div>
        ) : checkoutStep === 'success' ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6 animate-bounce">
                    <CheckCircle size={40} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white">تم الدفع بنجاح!</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">شكراً لثقتك في البيطار. الطلب في طريقه إليك 🚚</p>
            </div>
        ) : (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 dark:text-slate-600">
                    <ShoppingBag size={64} className="mb-4 opacity-20" />
                    <p className="font-bold text-lg text-gray-500 dark:text-gray-400">السلة فاضية!</p>
                    <p className="text-sm dark:text-gray-500">يلا نتسوق شوية حاجات للحيوان الأليف.</p>
                    <button 
                    onClick={onClose}
                    className="mt-6 text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                    العودة للمتجر
                    </button>
                </div>
            ) : (
                items.map(item => (
                    <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 rounded-xl bg-gray-100 dark:bg-slate-800 flex-shrink-0 overflow-hidden border border-gray-200 dark:border-slate-700">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-2 mb-1">{item.name}</h3>
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm mb-3">{item.price * item.quantity} ج.م</p>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 bg-gray-50 dark:bg-slate-800 rounded-lg p-1 border border-gray-100 dark:border-slate-700">
                                <button 
                                onClick={() => onUpdateQuantity(item.id, -1)}
                                className="w-6 h-6 flex items-center justify-center bg-white dark:bg-slate-700 rounded shadow-sm text-gray-600 dark:text-gray-300 hover:text-red-500 disabled:opacity-50 transition-colors"
                                disabled={item.quantity <= 1}
                                >
                                <Minus size={12} />
                                </button>
                                <span className="text-xs font-bold w-4 text-center text-gray-900 dark:text-white">{item.quantity}</span>
                                <button 
                                onClick={() => onUpdateQuantity(item.id, 1)}
                                className="w-6 h-6 flex items-center justify-center bg-white dark:bg-slate-700 rounded shadow-sm text-gray-600 dark:text-gray-300 hover:text-emerald-500 transition-colors"
                                >
                                <Plus size={12} />
                                </button>
                            </div>
                            <button 
                                onClick={() => onRemove(item.id)}
                                className="text-gray-400 hover:text-red-500 transition-colors p-2"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                    </div>
                ))
            )}
            </div>
        )}

        {/* Footer */}
        {items.length > 0 && !isCheckingOut && (
          <div className="p-6 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900">
             <div className="flex justify-between items-center mb-4 text-sm">
                <span className="text-gray-500 dark:text-gray-400 font-bold">الإجمالي</span>
                <span className="text-2xl font-black text-gray-900 dark:text-white">{total} ج.م</span>
             </div>
             <button 
                onClick={handleCheckout}
                className="w-full bg-gray-900 dark:bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-600 dark:hover:bg-emerald-700 transition-colors shadow-lg flex items-center justify-center gap-2"
             >
                <CreditCard size={18} />
                تأكيد ودفع
             </button>
          </div>
        )}

      </div>
    </>
  );
};

export default CartDrawer;
