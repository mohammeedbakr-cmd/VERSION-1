
import React, { useState } from 'react';
import { Doctor, Page, Appointment } from '../types';
import { 
  MapPin, Star, Stethoscope, ShieldCheck, Calendar, 
  CheckCircle, ArrowRight, CreditCard, Banknote, Briefcase, Award, ChevronLeft, 
  User, Phone, Info, Clock, Map, PhoneCall, Heart, Share2, Syringe, Scissors, 
  AlertCircle, Home, LayoutDashboard, X, Sparkles, ChevronDown, ChevronUp, GraduationCap
} from 'lucide-react';

interface DoctorProfilePageProps {
  doctor: Doctor | null;
  setPage: (page: Page) => void;
  isLoggedIn: boolean;
  onLoginReq: () => void;
  onBookAppointment: (appointment: Appointment) => void; 
}

const DoctorProfilePage: React.FC<DoctorProfilePageProps> = ({ doctor, setPage, isLoggedIn, onLoginReq, onBookAppointment }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'reviews'>('overview');
  const [expandedSections, setExpandedSections] = useState<string[]>(['bio', 'hours']);
  
  // Booking State
  const [selectedDay, setSelectedDay] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingStep, setBookingStep] = useState<'slot' | 'details' | 'success'>('slot');
  
  // Guest Info
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  if (!doctor) return <div className="min-h-screen flex items-center justify-center text-emerald-600 font-bold bg-gray-50 dark:bg-slate-900">جاري التحميل...</div>;

  const days = [
    { name: 'اليوم', date: '25 أكتوبر', slots: ['5:00 م', '5:30 م', '6:00 م', '7:30 م'] },
    { name: 'غداً', date: '26 أكتوبر', slots: ['1:00 م', '2:00 م', '4:00 م'] },
    { name: 'السبت', date: '27 أكتوبر', slots: ['10:00 ص', '10:30 ص', '11:00 ص'] }
  ];

  // Mock Services Data
  const services = [
    { name: 'كشف عام', price: doctor.price, icon: Stethoscope },
    { name: 'تطعيمات دورية', price: 250, icon: Syringe },
    { name: 'حلاقة وعناية', price: 300, icon: Scissors },
    { name: 'جراحة صغرى', price: 800, icon: ActivityIcon },
  ];

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const handleProceed = () => {
    if(!selectedSlot) {
        const btn = document.getElementById('book-btn');
        if(btn) {
            btn.classList.add('animate-shake');
            setTimeout(() => btn.classList.remove('animate-shake'), 500);
        }
        return;
    }
    setBookingStep('details');
  };

  const handleConfirmBooking = () => {
      if (!isLoggedIn && (!guestName || !guestPhone)) {
         alert("يرجى إدخال الاسم ورقم الهاتف لإتمام الحجز");
         return;
      }

      const newAppointment: Appointment = {
          id: Date.now().toString(),
          doctorName: doctor.name,
          doctorSpecialty: doctor.specialty,
          date: days[selectedDay].date,
          time: selectedSlot || '',
          status: 'upcoming',
          petName: isLoggedIn ? 'حيواني الأليف' : 'ضيف غير مسجل', 
          clientName: isLoggedIn ? 'عميل مسجل' : guestName,
          location: doctor.location,
          price: doctor.price
      };

      onBookAppointment(newAppointment);

      setTimeout(() => {
          setBookingStep('success');
      }, 500);
  };

  // Helper Accordion Component
  const AccordionItem = ({ id, title, icon: Icon, children }: any) => {
    const isOpen = expandedSections.includes(id);
    return (
      <div className="border border-gray-100 dark:border-slate-700 rounded-2xl overflow-hidden mb-4 transition-all bg-white dark:bg-slate-900 shadow-sm hover:shadow-md">
        <button
          onClick={() => toggleSection(id)}
          className={`w-full flex items-center justify-between p-5 font-bold text-gray-900 dark:text-white transition-colors ${isOpen ? 'bg-gray-50 dark:bg-slate-800' : 'hover:bg-gray-50 dark:hover:bg-slate-800'}`}
        >
          <div className="flex items-center gap-3">
            {Icon && <div className={`p-2 rounded-lg ${isOpen ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-gray-400'}`}><Icon size={20} /></div>}
            <span className="text-lg">{title}</span>
          </div>
          {isOpen ? <ChevronUp size={20} className="text-emerald-500" /> : <ChevronDown size={20} className="text-gray-400" />}
        </button>
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <div className="p-6 pt-0 text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-50 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="mt-4">
               {children}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 pt-20 pb-12 animate-fade-in transition-colors duration-300 font-sans relative">
      
      {/* Emergency Floating Button - Enhanced Visibility */}
      <a href={`tel:123456789`} className="fixed bottom-6 left-6 z-[60] flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 text-white px-6 py-4 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)] animate-pulse hover:animate-none transition-all hover:scale-105 border-4 border-white dark:border-slate-900 group">
          <AlertCircle className="animate-bounce" size={28} />
          <div className="flex flex-col items-start">
             <span className="font-black text-lg leading-none">طوارئ 24/7</span>
             <span className="text-[10px] opacity-90 font-bold hidden group-hover:inline-block transition-all">اضغط للاتصال فوراً</span>
          </div>
      </a>

      {/* Hero Header */}
      <div className="relative h-[300px] bg-slate-900 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover opacity-40" alt="Clinic Cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f8fafc] dark:from-slate-950 to-transparent"></div>
          
          <div className="absolute top-6 right-0 w-full px-4 sm:px-6 lg:px-8">
             <button className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white px-4 py-2 rounded-xl transition-colors flex items-center gap-2 font-bold text-sm" onClick={() => setPage(Page.SEARCH)}>
                <ArrowRight size={16} /> العودة للقائمة
             </button>
          </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-32 relative z-10">
        <div className="grid lg:grid-cols-3 gap-8 items-start">
            
            {/* --- Left Column: Clinic Info --- */}
            <div className="lg:col-span-2 space-y-6">
                
                {/* Main Profile Card */}
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 shadow-xl border border-gray-100 dark:border-slate-800 relative">
                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                        <div className="relative">
                            <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl">
                                <img src={doctor.imageUrl} alt={doctor.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="absolute -bottom-3 -right-3 bg-blue-500 text-white p-2 rounded-xl shadow-lg border-4 border-white dark:border-slate-800">
                                <ShieldCheck size={20} />
                            </div>
                        </div>

                        <div className="flex-1 w-full">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                                        {doctor.name}
                                        <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] px-2 py-1 rounded-full font-bold">موثق</span>
                                    </h1>
                                    <p className="text-gray-500 dark:text-gray-400 font-bold mb-3 flex items-center gap-1">
                                        <MapPin size={16} className="text-emerald-500" /> {doctor.location}
                                    </p>
                                </div>
                                <div className="text-center bg-yellow-50 dark:bg-yellow-900/10 px-4 py-2 rounded-2xl border border-yellow-100 dark:border-yellow-900/30">
                                    <div className="flex items-center gap-1 justify-center text-yellow-500 font-black text-xl">
                                        {doctor.rating} <Star className="fill-current" size={18} />
                                    </div>
                                    <span className="text-[10px] text-gray-400 font-bold">{doctor.reviewsCount} تقييم</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 mt-4">
                                <span className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                                    <Briefcase size={16} className="text-blue-500" /> {doctor.specialty}
                                </span>
                                <span className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                                    <Clock size={16} className="text-orange-500" /> انتظار: {doctor.waitingTime} دقيقة
                                </span>
                                <span className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                                    <CreditCard size={16} className="text-green-500" /> كشف: {doctor.price} ج.م
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-800 flex gap-4">
                        <button className="flex-1 bg-gray-50 dark:bg-slate-800 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                            <Share2 size={18} /> مشاركة العيادة
                        </button>
                        <button className="flex-1 bg-gray-50 dark:bg-slate-800 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                            <Heart size={18} /> حفظ في المفضلة
                        </button>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden min-h-[400px]">
                    <div className="flex border-b border-gray-100 dark:border-slate-800 px-8 pt-6 gap-8">
                        <button onClick={() => setActiveTab('overview')} className={`pb-4 text-sm font-bold border-b-4 transition-all ${activeTab === 'overview' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-gray-400'}`}>نظرة عامة</button>
                        <button onClick={() => setActiveTab('services')} className={`pb-4 text-sm font-bold border-b-4 transition-all ${activeTab === 'services' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-gray-400'}`}>الخدمات والأسعار</button>
                        <button onClick={() => setActiveTab('reviews')} className={`pb-4 text-sm font-bold border-b-4 transition-all ${activeTab === 'reviews' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-gray-400'}`}>آراء المربين</button>
                    </div>

                    <div className="p-8">
                        {activeTab === 'overview' && (
                            <div className="space-y-2 animate-fade-in">
                                {/* Accordion for Biography */}
                                <AccordionItem id="bio" title="عن الطبيب والعيادة" icon={Info}>
                                    <p className="leading-loose mb-4">{doctor.about || doctor.bio}</p>
                                    
                                    {/* Inline Gallery in Accordion */}
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 mt-6 flex items-center gap-2 text-xs"><Map size={14}/> صور من العيادة</h4>
                                    <div className="grid grid-cols-3 gap-2">
                                        {doctor.images?.map((img, i) => (
                                            <img key={i} src={img} className="rounded-xl object-cover w-full h-24 shadow-sm hover:scale-105 transition-transform cursor-pointer" alt="Clinic" />
                                        )) || <p className="text-gray-400 text-xs">لا توجد صور إضافية</p>}
                                    </div>
                                </AccordionItem>

                                {/* Accordion for Qualifications */}
                                <AccordionItem id="qualifications" title="المؤهلات والشهادات" icon={GraduationCap}>
                                    <ul className="space-y-3">
                                        {doctor.qualifications && doctor.qualifications.length > 0 ? (
                                            doctor.qualifications.map((q, i) => (
                                                <li key={i} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700">
                                                    <div className="bg-emerald-100 dark:bg-emerald-900/40 p-1.5 rounded-full mt-0.5">
                                                        <Award size={14} className="text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                    <span className="font-bold text-gray-700 dark:text-gray-300 text-sm">{q}</span>
                                                </li>
                                            ))
                                        ) : (
                                            <p className="text-gray-400 italic">لم يتم إضافة مؤهلات.</p>
                                        )}
                                    </ul>
                                </AccordionItem>

                                {/* Accordion for Working Hours */}
                                <AccordionItem id="hours" title="مواعيد العمل" icon={Clock}>
                                    <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-xl grid grid-cols-2 gap-4 text-sm border border-gray-100 dark:border-slate-700">
                                        <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-slate-700">
                                            <span className="text-gray-500 dark:text-gray-400">السبت - الخميس</span>
                                            <span className="font-bold dark:text-white">10:00 ص - 10:00 م</span>
                                        </div>
                                        <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-slate-700">
                                            <span className="text-gray-500 dark:text-gray-400">الجمعة</span>
                                            <span className="font-bold text-emerald-500">2:00 م - 10:00 م</span>
                                        </div>
                                        <div className="col-span-2 text-xs text-center text-gray-400 pt-2">
                                            * المواعيد قد تختلف في العطلات الرسمية
                                        </div>
                                    </div>
                                </AccordionItem>
                            </div>
                        )}

                        {activeTab === 'services' && (
                            <div className="grid gap-4 animate-fade-in">
                                {services.map((svc, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                                                <svc.icon size={20} />
                                            </div>
                                            <span className="font-bold text-gray-900 dark:text-white">{svc.name}</span>
                                        </div>
                                        <span className="font-black text-emerald-600 dark:text-emerald-400">{svc.price} ج.م</span>
                                    </div>
                                ))}
                            </div>
                        )}

                         {activeTab === 'reviews' && (
                             <div className="animate-fade-in space-y-6">
                                 {/* AI Summary Block */}
                                 <div className="bg-purple-50 dark:bg-purple-900/10 p-5 rounded-2xl border border-purple-100 dark:border-purple-900/30">
                                     <div className="flex items-center gap-2 mb-2">
                                         <Sparkles className="text-purple-500" size={18} />
                                         <h4 className="font-bold text-purple-900 dark:text-purple-300 text-sm">ملخص الذكاء الاصطناعي</h4>
                                     </div>
                                     <p className="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
                                         بناءً على {doctor.reviewsCount} تقييم، يجمع المرضى على أن الطبيب متميز في التشخيص الدقيق والتعامل الرحيم مع الحيوانات. العيادة نظيفة للغاية، ولكن البعض أشار إلى وقت انتظار أطول من المتوقع قليلاً في أوقات الذروة.
                                     </p>
                                 </div>

                                 <div className="text-center py-6">
                                     <div className="bg-gray-50 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <Star className="text-gray-300 dark:text-gray-600" size={28} />
                                     </div>
                                     <h3 className="font-bold text-gray-900 dark:text-white mb-1">كن أول من يقيم العيادة</h3>
                                     <p className="text-gray-500 dark:text-gray-400 text-xs">التقييمات تساعد المربين الآخرين في اختيار الطبيب المناسب.</p>
                                 </div>
                             </div>
                        )}
                    </div>
                </div>
            </div>

            {/* --- Right Column: Booking Card (Sticky) --- */}
            <div className="lg:col-span-1">
                <div id="booking-card" className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-emerald-100 dark:border-emerald-900/30 sticky top-28 overflow-hidden z-20">
                    
                    {/* Booking Header */}
                    <div className="bg-slate-900 dark:bg-emerald-950 p-6 text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl -mr-10 -mt-10"></div>
                        {bookingStep === 'details' && (
                            <button onClick={() => setBookingStep('slot')} className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all">
                                <ChevronLeft size={24} className="rotate-180" />
                            </button>
                        )}
                        <h3 className="text-xl font-black relative z-10">
                            {bookingStep === 'slot' ? 'احجز موعدك الآن' : 'استكمال البيانات'}
                        </h3>
                    </div>
                    
                    <div className="p-6">
                        {bookingStep === 'slot' ? (
                            <div className="animate-fade-in">
                                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                                    <Calendar className="w-4 h-4 text-emerald-500" /> الأيام المتاحة
                                </h4>
                                <div className="flex bg-gray-100 dark:bg-slate-800 rounded-xl p-1.5 mb-6">
                                    {days.map((day, idx) => (
                                        <button 
                                            key={idx}
                                            onClick={() => { setSelectedDay(idx); setSelectedSlot(null); }}
                                            className={`flex-1 text-center py-2.5 rounded-lg text-xs transition-all ${selectedDay === idx ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400 font-black' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 font-bold'}`}
                                        >
                                            {day.name} <br/> <span className="opacity-70 font-normal">{day.date}</span>
                                        </button>
                                    ))}
                                </div>
                                
                                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                                    <Clock className="w-4 h-4 text-emerald-500" /> المواعيد
                                </h4>
                                <div className="grid grid-cols-2 gap-2 mb-6">
                                    {days[selectedDay].slots.map((slot) => (
                                        <button
                                            key={slot}
                                            onClick={() => setSelectedSlot(slot)}
                                            className={`py-3 px-2 rounded-xl border text-sm transition-all font-bold ${selectedSlot === slot ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg scale-[1.02]' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-100 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-slate-700'}`}
                                        >
                                            {slot}
                                        </button>
                                    ))}
                                </div>
                                
                                <button 
                                    id="book-btn"
                                    onClick={handleProceed}
                                    className={`w-full py-4 rounded-xl font-bold text-base transition-all shadow-lg flex items-center justify-center gap-2 mb-3 ${selectedSlot ? 'bg-gray-900 dark:bg-emerald-600 text-white hover:bg-emerald-600 dark:hover:bg-emerald-700 hover:-translate-y-1' : 'bg-gray-200 dark:bg-slate-800 text-gray-400 dark:text-slate-600 cursor-not-allowed'}`}
                                >
                                    متابعة الحجز <ChevronLeft size={18} />
                                </button>
                                
                                {/* Explicit Emergency Button in Card */}
                                <a 
                                    href="tel:123456789"
                                    className="w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border-2 border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Phone size={16} /> حجز طوارئ (اتصال)
                                </a>

                                <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">لا يشترط الدفع أونلاين</p>
                            </div>
                        ) : (
                            <div className="animate-fade-in space-y-6">
                                <div className="bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 text-sm">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-gray-500 dark:text-gray-400 font-bold">الموعد:</span>
                                        <span className="font-black text-emerald-600 dark:text-emerald-400">{days[selectedDay].date} - {selectedSlot}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500 dark:text-gray-400 font-bold">السعر:</span>
                                        <span className="font-black text-gray-900 dark:text-white">{doctor.price} ج.م (دفع في العيادة)</span>
                                    </div>
                                </div>

                                {!isLoggedIn && (
                                    <div className="space-y-4 pt-2">
                                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-xs text-blue-700 dark:text-blue-300 leading-relaxed font-bold border border-blue-100 dark:border-blue-800">
                                            💡 يمكنك الحجز كزائر (بدون حساب)، أو تسجيل الدخول لحفظ بياناتك للمرات القادمة.
                                        </div>
                                        
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 mb-1 block">الاسم بالكامل (مطلوب)</label>
                                            <input 
                                                type="text" 
                                                placeholder="مثال: أحمد محمد" 
                                                value={guestName}
                                                onChange={(e) => setGuestName(e.target.value)}
                                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-emerald-500 dark:text-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 mb-1 block">رقم الهاتف (مطلوب للتأكيد)</label>
                                            <input 
                                                type="tel" 
                                                placeholder="01xxxxxxxxx" 
                                                value={guestPhone}
                                                onChange={(e) => setGuestPhone(e.target.value)}
                                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-emerald-500 dark:text-white"
                                            />
                                        </div>

                                        <button 
                                            onClick={onLoginReq}
                                            className="w-full text-emerald-600 dark:text-emerald-400 text-sm font-bold hover:underline text-center mt-2"
                                        >
                                            لديك حساب بالفعل؟ سجل دخولك (كمربي)
                                        </button>
                                    </div>
                                )}

                                <button 
                                    onClick={handleConfirmBooking}
                                    className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-colors shadow-lg hover:-translate-y-1 transform duration-200 flex items-center justify-center gap-2"
                                >
                                    تأكيد الحجز النهائي <CheckCircle size={20} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Enhanced Success Modal */}
      {bookingStep === 'success' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fade-in">
           <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col border border-white/20 dark:border-slate-700/50">
             
             {/* Modal Header Decor */}
             <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-emerald-500/10 to-transparent"></div>
             <button onClick={() => setPage(Page.LANDING)} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 z-10 p-2 bg-white/50 dark:bg-slate-900/50 rounded-full"><X size={20}/></button>

             <div className="p-8 text-center relative z-10 pt-10">
                <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner animate-bounce-slow ring-8 ring-emerald-50 dark:ring-emerald-900/10">
                    <CheckCircle size={48} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                
                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">تم الحجز بنجاح!</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm font-medium">سيتم الاتصال بك لتأكيد الموعد قريباً</p>

                {/* Ticket Details */}
                <div className="bg-gray-50 dark:bg-slate-900 rounded-3xl p-6 mb-8 border border-gray-100 dark:border-slate-700 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600"></div>
                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200 dark:border-slate-700 border-dashed">
                        <div className="text-right">
                            <p className="text-xs text-gray-400 font-bold mb-1">الطبيب</p>
                            <p className="font-black text-gray-900 dark:text-white text-sm">{doctor.name}</p>
                        </div>
                        <div className="text-left">
                            <p className="text-xs text-gray-400 font-bold mb-1">التخصص</p>
                            <p className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{doctor.specialty}</p>
                        </div>
                    </div>
                    <div className="flex justify-between items-center">
                        <div className="text-right">
                            <p className="text-xs text-gray-400 font-bold mb-1">التاريخ</p>
                            <p className="font-black text-gray-900 dark:text-white text-lg">{days[selectedDay].date}</p>
                        </div>
                        <div className="text-left">
                            <p className="text-xs text-gray-400 font-bold mb-1">الموعد</p>
                            <p className="font-black text-gray-900 dark:text-white text-lg">{selectedSlot}</p>
                        </div>
                    </div>
                </div>
                
                <div className="space-y-3">
                    {isLoggedIn ? (
                        <button 
                            onClick={() => setPage(Page.CLIENT_DASHBOARD)}
                            className="w-full bg-gray-900 dark:bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 dark:hover:bg-emerald-700 transition-all shadow-lg flex items-center justify-center gap-2"
                        >
                            <LayoutDashboard size={20} />
                            الذهاب للوحة التحكم
                        </button>
                    ) : (
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-xs text-blue-700 dark:text-blue-300 font-bold mb-3">
                            نصيحة: سجل حساب عشان تتابع تاريخك المرضي بسهولة!
                        </div>
                    )}
                    
                    <button 
                        onClick={() => setPage(Page.LANDING)}
                        className="w-full bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-300 py-3.5 rounded-2xl font-bold hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
                    >
                        <Home size={18} />
                        العودة للرئيسية
                    </button>
                </div>
             </div>
           </div>
         </div>
      )}
      
      <style>
          {`
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                20%, 40%, 60%, 80% { transform: translateX(5px); }
            }
            .animate-shake {
                animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
            }
          `}
      </style>
    </div>
  );
};

// Helper component for services icon if needed
const ActivityIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);

export default DoctorProfilePage;
