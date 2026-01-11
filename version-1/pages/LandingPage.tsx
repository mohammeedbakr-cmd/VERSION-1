
import React, { useState } from 'react';
import { Search, ArrowLeft, Stethoscope, ShoppingBag, Users, MapPin, Activity, Star, CheckCircle, Shield, Clock, Heart, Award, Quote } from 'lucide-react';
import { Page, Specialty } from '../types';
import { MOCK_DOCTORS, CITIES } from '../constants';
import DoctorCard from '../components/DoctorCard';

interface LandingPageProps {
  setPage: (page: Page) => void;
  onSelectDoctor: (doctor: any) => void;
  onSearch: (filters: { specialty: string; city: string }) => void;
  onJoinDoctor: () => void; // وظيفة جديدة
}

const LandingPage: React.FC<LandingPageProps> = ({ setPage, onSelectDoctor, onSearch, onJoinDoctor }) => {
  const [specialty, setSpecialty] = useState('');
  const [city, setCity] = useState('');

  const handleSearchClick = () => {
    onSearch({ specialty, city });
  };

  const topDoctors = [...MOCK_DOCTORS].sort((a, b) => b.rating - a.rating).slice(0, 4);

  return (
    <div className="min-h-screen pt-24 pb-12 relative overflow-hidden font-sans">
      
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none -z-10 h-full w-full opacity-60"></div>

      {/* --- HERO SECTION --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24 relative z-10">
        <div className="text-center max-w-4xl mx-auto animate-slide-up">
            
            <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-4 py-1.5 rounded-full text-xs font-bold mb-6 border border-emerald-100 dark:border-emerald-800 shadow-sm hover:scale-105 transition-transform">
                <Shield size={14} /> المنصة البيطرية رقم #1 في مصر
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-gray-900 dark:text-white leading-[1.2] mb-6 tracking-tight drop-shadow-sm">
              رعاية متكاملة <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                لصديقك الوفي 🐾
              </span>
            </h1>

            <p className="text-xl text-gray-500 dark:text-gray-400 leading-relaxed mb-10 max-w-2xl mx-auto font-medium">
              احجز مع أفضل الأطباء البيطريين، اطلب زيارة منزلية، أو تسوق مستلزمات حيوانك الأليف. كل ده في مكان واحد بضغطة زر.
            </p>

            {/* Floating Search Bar */}
            <div className="bg-white dark:bg-slate-800 p-3 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-slate-700 flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto transition-all transform hover:scale-[1.01] hover:shadow-emerald-900/10">
              <div className="flex-1 relative group">
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors">
                    <Stethoscope size={20} />
                </div>
                <select 
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-900 h-14 rounded-2xl pr-12 pl-4 outline-none text-gray-700 dark:text-gray-200 font-bold appearance-none text-sm cursor-pointer border-2 border-transparent focus:border-emerald-500 transition-all"
                >
                  <option value="" className="dark:bg-slate-800">ابحث بالتخصص (مثال: جراحة)</option>
                  {Object.values(Specialty).map(s => <option key={s} value={s} className="dark:bg-slate-800">{s}</option>)}
                </select>
              </div>
              <div className="flex-1 relative group">
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors">
                    <MapPin size={20} />
                </div>
                <select 
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-900 h-14 rounded-2xl pr-12 pl-4 outline-none text-gray-700 dark:text-gray-200 font-bold appearance-none text-sm cursor-pointer border-2 border-transparent focus:border-emerald-500 transition-all"
                >
                  <option value="" className="dark:bg-slate-800">اختار المنطقة</option>
                  {CITIES.map(c => <option key={c} value={c} className="dark:bg-slate-800">{c}</option>)}
                </select>
              </div>
              <button 
                onClick={handleSearchClick}
                className="bg-gray-900 dark:bg-emerald-600 hover:bg-emerald-600 dark:hover:bg-emerald-700 text-white px-8 h-14 rounded-2xl font-bold transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2"
              >
                <Search size={20} /> ابحث الآن
              </button>
            </div>

            {/* Stats */}
            <div className="flex justify-center gap-8 mt-12 opacity-70">
                <div className="text-center">
                    <p className="text-3xl font-black text-gray-900 dark:text-white">+500</p>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">طبيب معتمد</p>
                </div>
                <div className="h-10 w-px bg-gray-300 dark:bg-slate-700"></div>
                <div className="text-center">
                    <p className="text-3xl font-black text-gray-900 dark:text-white">+12k</p>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">حجز ناجح</p>
                </div>
                <div className="h-10 w-px bg-gray-300 dark:bg-slate-700"></div>
                <div className="text-center">
                    <p className="text-3xl font-black text-gray-900 dark:text-white">4.9</p>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">تقييم عام</p>
                </div>
            </div>
        </div>
      </div>

      {/* --- SERVICES GRID --- */}
      <div className="bg-white dark:bg-slate-900 py-24 border-t border-b border-gray-100 dark:border-slate-800 transition-colors">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-black text-gray-900 dark:text-white">خدماتنا صممت لراحتك</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
               <div onClick={() => setPage(Page.SEARCH)} className="group cursor-pointer p-8 rounded-[2.5rem] bg-gray-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:shadow-xl transition-all duration-300 border border-transparent hover:border-emerald-100 dark:hover:border-slate-600 text-center relative overflow-hidden">
                  <div className="w-20 h-20 bg-white dark:bg-slate-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                     <Stethoscope size={36} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">حجز عيادات</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-4">اختر من بين مئات الأطباء المعتمدين في جميع التخصصات.</p>
               </div>

               <div onClick={() => setPage(Page.SHOP)} className="group cursor-pointer p-8 rounded-[2.5rem] bg-gray-50 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 hover:shadow-xl transition-all duration-300 border border-transparent hover:border-orange-100 dark:hover:border-slate-600 text-center relative overflow-hidden">
                  <div className="w-20 h-20 bg-white dark:bg-slate-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm text-orange-500 dark:text-orange-400 group-hover:scale-110 transition-transform">
                     <ShoppingBag size={36} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">متجر البيطار</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-4">كل ما يحتاجه أليفك من طعام ودواء واكسسوارات.</p>
               </div>

               <div onClick={() => setPage(Page.COMMUNITY)} className="group cursor-pointer p-8 rounded-[2.5rem] bg-gray-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 hover:shadow-xl transition-all duration-300 border border-transparent hover:border-blue-100 dark:hover:border-slate-600 text-center relative overflow-hidden">
                  <div className="w-20 h-20 bg-white dark:bg-slate-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm text-blue-500 dark:text-blue-400 group-hover:scale-110 transition-transform">
                     <Users size={36} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">مجتمع المربين</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-4">شارك تجربتك واستفد من خبرات الآخرين في المنتدى.</p>
               </div>
            </div>
         </div>
      </div>

      {/* --- FEATURED DOCTORS --- */}
      <div className="bg-gray-50 dark:bg-slate-800/50 py-24 border-y border-gray-100 dark:border-slate-800">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
                <div>
                <h2 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                    <Award className="text-yellow-500" /> الأطباء المميزين
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2">صفوة الأطباء البيطريين لضمان أفضل رعاية</p>
                </div>
                <button onClick={() => setPage(Page.SEARCH)} className="text-emerald-600 dark:text-emerald-400 font-bold text-sm hover:underline flex items-center gap-1">
                عرض الكل <ArrowLeft size={16} />
                </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {topDoctors.map(doctor => (
                <DoctorCard key={doctor.id} doctor={doctor} onBook={onSelectDoctor} />
                ))}
            </div>
         </div>
      </div>

      {/* --- DOCTOR CTA --- */}
      <div className="bg-gray-900 text-white py-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full mix-blend-overlay filter blur-[120px] opacity-20"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
              <span className="text-blue-400 font-bold tracking-widest uppercase text-sm mb-4 block">للأطباء والمراكز</span>
              <h2 className="text-4xl font-black mb-6">انضم لأكبر شبكة طبية بيطرية</h2>
              <p className="text-gray-400 mb-8 max-w-2xl mx-auto">نظام إدارة عيادة متكامل، وصول لآلاف العملاء، وتنظيم مواعيدك بذكاء.</p>
              <button 
                onClick={onJoinDoctor}
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-900/50"
              >
                  سجل كطبيب الآن
              </button>
          </div>
      </div>

    </div>
  );
};

export default LandingPage;
