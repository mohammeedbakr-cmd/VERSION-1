
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Notification, { NotificationType } from './components/Notification';
import LandingPage from './pages/LandingPage';
import SearchPage from './pages/SearchPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import ShopPage from './pages/ShopPage';
import CommunityPage from './pages/CommunityPage';
import ClientDashboard from './pages/ClientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import ForumPage from './pages/ForumPage';
import RewardsPage from './pages/RewardsPage';
import VetBot from './components/VetBot';
import CartDrawer from './components/CartDrawer';
import LoginModal from './components/LoginModal';
import SplashScreen from './components/SplashScreen';
import { Page, Doctor, Product, CartItem, UserRole, Appointment, Order, Prescription } from './types';
import { MOCK_APPOINTMENTS, MOCK_DOCTORS } from './constants'; 
import { ArrowUp, ShoppingBag } from 'lucide-react';

interface NotificationState {
  message: string;
  type: NotificationType;
}

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>(Page.LANDING);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [notification, setNotification] = useState<NotificationState | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // --- Central Data Store (The System) ---
  // Client Data
  const [userAppointments, setUserAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  
  // Prescriptions Data (New Feature)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([
      {
          id: 'rx-123',
          doctorName: 'د. محمد يحيى',
          patientName: 'بندق',
          date: '2024-10-25',
          diagnosis: 'التهاب معدي بسيط',
          medications: [
              { name: 'Antinal Syrup', dosage: '5 سم كل 12 ساعة', notes: 'قبل الأكل' },
              { name: 'Gast-Reg', dosage: 'قرص قبل الأكل', notes: '3 مرات يومياً' }
          ],
          notes: 'يرجى منع الدراي فود لمدة يومين والاعتماد على المسلوق.'
      }
  ]);
  
  // Doctor Data (Simulating Backend for Dr. Mohamed)
  // Request Data
  const [doctorRequests, setDoctorRequests] = useState<Appointment[]>([
    {
      id: 'req1',
      doctorName: 'د. محمد يحيى',
      doctorSpecialty: 'جراحة',
      date: 'اليوم',
      time: '04:00 م',
      status: 'upcoming', 
      petName: 'لولو (قطة)',
      clientName: 'أحمد سعيد',
      location: 'العيادة',
      type: 'checkup',
      price: 450
    },
    {
      id: 'req2',
      doctorName: 'د. محمد يحيى',
      doctorSpecialty: 'جراحة',
      date: 'اليوم',
      time: '05:30 م',
      status: 'upcoming', 
      petName: 'روكي (كلب)',
      clientName: 'منى زكي',
      location: 'العيادة',
      type: 'emergency',
      price: 600
    }
  ]);

  // Appointment Data (Schedule)
  const [doctorAppointments, setDoctorAppointments] = useState<Appointment[]>([
      {
        id: 'apt1',
        doctorName: 'د. محمد يحيى',
        doctorSpecialty: 'جراحة',
        date: 'اليوم',
        time: '12:00 م',
        status: 'completed',
        petName: 'سمسم (قط)',
        clientName: 'كريم عادل',
        location: 'العيادة',
        type: 'checkup',
        price: 450
      },
      {
        id: 'apt2',
        doctorName: 'د. محمد يحيى',
        doctorSpecialty: 'جراحة',
        date: 'اليوم',
        time: '01:00 م',
        status: 'upcoming',
        petName: 'بيلا (كلب)',
        clientName: 'نادية مصطفى',
        location: 'العيادة',
        type: 'checkup',
        price: 450
      },
      {
        id: 'apt3',
        doctorName: 'د. محمد يحيى',
        doctorSpecialty: 'جراحة',
        date: 'اليوم',
        time: '02:30 م',
        status: 'upcoming',
        petName: 'موكا (قط)',
        clientName: 'عمر شريف',
        location: 'زيارة منزلية',
        type: 'checkup',
        price: 600
      }
  ]);

  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalPreSelectedRole, setLoginModalPreSelectedRole] = useState<UserRole | null>(null);
  
  // UI State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchFilters, setSearchFilters] = useState({ specialty: '', city: '' });
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const isDark = savedTheme === 'dark';
    setIsDarkMode(isDark);
    if (isDark) document.documentElement.classList.add('dark');
    
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark');
  };

  const showNotification = (message: string, type: NotificationType = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // --- Navigation Logic ---
  const handlePageChange = (page: Page) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Route Protection Logic
    // Fix: We exclude DOCTOR_PROFILE from the protection check because it starts with 'doctor_' but is public.
    const isDoctorOnlyPage = page.startsWith('doctor_') && page !== Page.DOCTOR_PROFILE;

    if (isDoctorOnlyPage && (!isLoggedIn || userRole !== UserRole.DOCTOR)) {
        showNotification('يجب تسجيل الدخول كطبيب أولاً للوصول لهذه الصفحة', 'error');
        setLoginModalPreSelectedRole(UserRole.DOCTOR);
        setShowLoginModal(true);
        return;
    }
    
    setCurrentPage(page);
  };

  // --- Auth Handlers ---
  const handleLogin = (role: UserRole) => {
    setIsLoggedIn(true);
    setUserRole(role);
    setShowLoginModal(false);
    setLoginModalPreSelectedRole(null); 
    
    if (role === UserRole.DOCTOR) {
        handlePageChange(Page.DOCTOR_DASHBOARD);
        showNotification('مرحباً بك د. محمد في لوحة التحكم', 'success');
    } else {
        if (currentPage === Page.DOCTOR_PROFILE) {
            showNotification('تم تسجيل الدخول بنجاح. يمكنك إكمال الحجز الآن', 'success');
        } else {
            handlePageChange(Page.CLIENT_DASHBOARD);
            showNotification('أهلاً بك يا محمود', 'success');
        }
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
    handlePageChange(Page.LANDING);
    showNotification('تم تسجيل الخروج بنجاح', 'info');
  };

  // --- Data Handlers (System Logic) ---
  
  // 1. Client Books Appointment
  const handleAddAppointment = (appt: Appointment) => {
      // Add to client's list
      setUserAppointments(prev => [appt, ...prev]);
      
      // Simulate sending request to Doctor's system
      setDoctorRequests(prev => [{...appt, clientName: appt.clientName || 'ضيف', type: 'checkup', price: appt.price || 450}, ...prev]);
      
      // We don't show notification here because DoctorProfilePage handles the success modal
  };

  // 2. Client Places Order
  const handleAddOrder = (order: Order) => {
      setUserOrders(prev => [order, ...prev]);
      showNotification('📦 تم استلام طلبك، جاري التجهيز', 'success');
  };

  // 3. Doctor Adds Prescription (E-Prescription)
  const handleAddPrescription = (rx: Prescription) => {
      setPrescriptions(prev => [rx, ...prev]);
      showNotification('تم إرسال الروشيتة للمريض بنجاح', 'success');
  };

  // 4. Doctor Accepts/Rejects Request
  const handleDoctorAction = (id: string, action: 'accept' | 'reject') => {
      if (action === 'accept') {
          const req = doctorRequests.find(r => r.id === id);
          if (req) {
              setDoctorAppointments(prev => [req, ...prev]);
              setDoctorRequests(prev => prev.filter(r => r.id !== id));
              // Update Client Status (Simulation)
              setUserAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'upcoming' } : a));
              showNotification('تم قبول الموعد وإضافته للجدول', 'success');
          }
      } else {
          setDoctorRequests(prev => prev.filter(r => r.id !== id));
          setUserAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
          showNotification('تم رفض الطلب', 'info');
      }
  };

  // --- Cart Handlers ---
  const addToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
    showNotification('تمت الإضافة للسلة', 'success');
  };

  const removeFromCart = (id: string) => setCartItems(prev => prev.filter(item => item.id !== id));
  
  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const clearCart = () => setCartItems([]);

  // Helper to find doctor from appointment logic
  const navigateToDoctorFromAppointment = (doctorName: string) => {
      const doc = MOCK_DOCTORS.find(d => d.name === doctorName);
      if (doc) {
          setSelectedDoctor(doc);
          handlePageChange(Page.DOCTOR_PROFILE);
      } else {
          showNotification('صفحة الطبيب غير متوفرة حالياً', 'info');
      }
  };

  // --- Render Page Logic ---
  const renderPage = () => {
    if (isLoggedIn && userRole === UserRole.DOCTOR) {
        // Map pages properly to the dashboard component tabs
        let tab: 'overview' | 'patients' | 'financial' | 'schedule' | 'settings' | 'support' = 'overview';
        if (currentPage === Page.DOCTOR_SCHEDULE) tab = 'schedule';
        if (currentPage === Page.DOCTOR_PATIENTS) tab = 'patients';
        if (currentPage === Page.DOCTOR_WALLET) tab = 'financial';
        if (currentPage === Page.DOCTOR_SETTINGS) tab = 'settings';
        if (currentPage === Page.DOCTOR_SUPPORT) tab = 'support';
        
        return (
            <DoctorDashboard 
                setPage={handlePageChange} 
                initialTab={tab} 
                requests={doctorRequests}
                appointments={doctorAppointments}
                onAction={handleDoctorAction}
                onAddPrescription={handleAddPrescription}
            />
        );
    }

    switch (currentPage) {
      case Page.LANDING:
        return <LandingPage 
            setPage={handlePageChange} 
            onSelectDoctor={(d) => { setSelectedDoctor(d); handlePageChange(Page.DOCTOR_PROFILE); }} 
            onSearch={(f) => { setSearchFilters(f); handlePageChange(Page.SEARCH); }} 
            onJoinDoctor={() => {
                setLoginModalPreSelectedRole(UserRole.DOCTOR);
                setShowLoginModal(true);
            }}
        />;
      case Page.SEARCH:
        return <SearchPage setPage={handlePageChange} initialFilters={searchFilters} onSelectDoctor={(d) => { setSelectedDoctor(d); handlePageChange(Page.DOCTOR_PROFILE); }} />;
      case Page.DOCTOR_PROFILE:
        return (
            <DoctorProfilePage 
                doctor={selectedDoctor} 
                setPage={handlePageChange} 
                isLoggedIn={isLoggedIn}
                onLoginReq={() => {
                    // FIX: Force role to CLIENT when booking an appointment from profile page
                    setLoginModalPreSelectedRole(UserRole.CLIENT); 
                    setShowLoginModal(true);
                }}
                onBookAppointment={handleAddAppointment}
            />
        );
      case Page.SHOP:
        return <ShopPage setPage={handlePageChange} onAddToCart={addToCart} onOpenCart={() => setIsCartOpen(true)} cartCount={cartItems.reduce((a, b) => a + b.quantity, 0)} />;
      case Page.COMMUNITY:
        return <CommunityPage setPage={handlePageChange} />;
      case Page.CLIENT_DASHBOARD:
        return isLoggedIn 
            ? <ClientDashboard 
                setPage={handlePageChange} 
                appointments={userAppointments} 
                orders={userOrders}
                prescriptions={prescriptions}
                onDoctorClick={(doctorName) => navigateToDoctorFromAppointment(doctorName)} 
              />
            : <LandingPage setPage={handlePageChange} onSelectDoctor={(d) => { setSelectedDoctor(d); handlePageChange(Page.DOCTOR_PROFILE); }} onSearch={(f) => { setSearchFilters(f); handlePageChange(Page.SEARCH); }} onJoinDoctor={() => {setLoginModalPreSelectedRole(UserRole.DOCTOR); setShowLoginModal(true);}}/>;
      case Page.FORUM:
        return <ForumPage setPage={handlePageChange} />;
      case Page.REWARDS:
        return <RewardsPage setPage={handlePageChange} />;
      default:
        return <LandingPage setPage={handlePageChange} onSelectDoctor={(d) => { setSelectedDoctor(d); handlePageChange(Page.DOCTOR_PROFILE); }} onSearch={(f) => { setSearchFilters(f); handlePageChange(Page.SEARCH); }} onJoinDoctor={() => {setLoginModalPreSelectedRole(UserRole.DOCTOR); setShowLoginModal(true);}}/>;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 selection:bg-emerald-500 selection:text-white flex flex-col" dir="rtl">
      
      {loading && <SplashScreen onFinish={() => setLoading(false)} />}

      <Navbar 
        setPage={handlePageChange} 
        currentPage={currentPage} 
        isLoggedIn={isLoggedIn}
        userRole={userRole}
        onLoginClick={() => { setLoginModalPreSelectedRole(null); setShowLoginModal(true); }}
        onProfileClick={() => handlePageChange(userRole === UserRole.DOCTOR ? Page.DOCTOR_DASHBOARD : Page.CLIENT_DASHBOARD)}
        onLogout={handleLogout}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        onCartClick={() => setIsCartOpen(true)}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />
      
      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}

      <VetBot userRole={userRole} />
      
      {/* Floating Cart Button */}
      {cartItems.length > 0 && userRole !== UserRole.DOCTOR && currentPage !== Page.SHOP && (
          <div onClick={() => setIsCartOpen(true)} className="fixed bottom-24 left-6 z-[80] bg-slate-900 dark:bg-emerald-600 text-white p-4 rounded-full shadow-2xl animate-fade-in flex items-center gap-3 cursor-pointer hover:scale-110 transition-transform border-4 border-white dark:border-slate-900 group">
              <div className="relative">
                  <ShoppingBag size={24} className="group-hover:animate-bounce" />
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-slate-900">{cartItems.reduce((acc, item) => acc + item.quantity, 0)}</span>
              </div>
          </div>
      )}

      {/* Shared Cart Drawer */}
      {userRole !== UserRole.DOCTOR && (
        <CartDrawer 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          items={cartItems} 
          onRemove={removeFromCart} 
          onUpdateQuantity={updateQuantity} 
          onClearCart={clearCart} 
          onAddOrder={handleAddOrder}
        />
      )}

      {showLoginModal && (
        <LoginModal 
            key={loginModalPreSelectedRole ? `forced-${loginModalPreSelectedRole}` : 'choice'} // Ensure re-mount on role force
            onClose={() => {
                setShowLoginModal(false);
                setLoginModalPreSelectedRole(null); 
            }} 
            onLogin={handleLogin} 
            initialRole={loginModalPreSelectedRole}
        />
      )}

      {/* Increased padding-top to 28 to ensure content starts below fixed Navbar */}
      <main className="flex-1 pt-28 pb-20 relative z-10">
        {renderPage()}
      </main>
      
      <Footer setPage={handlePageChange} />
      
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
        className={`fixed bottom-8 right-6 z-[90] bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-white p-3 rounded-full shadow-lg transition-all duration-500 transform hover:scale-110 ${showScrollTop ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}
      >
        <ArrowUp size={24} />
      </button>

    </div>
  );
};

export default App;
