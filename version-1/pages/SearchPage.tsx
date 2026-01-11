
import React, { useState, useEffect } from 'react';
import { Filter, SlidersHorizontal, SearchX, Check, Map as MapIcon, List, LayoutGrid, Star, MapPin, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Doctor, Specialty, Page } from '../types';
import { MOCK_DOCTORS } from '../constants';
import DoctorCard from '../components/DoctorCard';
import MapView from '../components/MapView';

interface SearchPageProps {
  setPage: (page: Page) => void;
  initialFilters: { specialty: string; city: string };
  onSelectDoctor: (doctor: Doctor) => void;
}

const SearchPage: React.FC<SearchPageProps> = ({ setPage, initialFilters, onSelectDoctor }) => {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false); // Mobile state
  const [isDesktopFiltersVisible, setIsDesktopFiltersVisible] = useState(true); // Desktop state

  const [filters, setFilters] = useState({
    specialty: '',
    city: '',
    availability: false,
  });

  // Sync with props when they change (or on mount)
  useEffect(() => {
    setFilters(prev => ({
        ...prev,
        specialty: initialFilters.specialty,
        city: initialFilters.city
    }));
  }, [initialFilters]);

  const filteredDoctors = MOCK_DOCTORS.filter(doc => {
    if (filters.specialty && doc.specialty !== filters.specialty) return false;
    // Note: City filter is partial match
    if (filters.city && !doc.location.includes(filters.city)) return false;
    if (filters.availability && !doc.available) return false;
    return true;
  });

  const FilterContent = () => (
    <>
        <div className="flex items-center justify-between mb-6">
        <h2 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
            <Filter size={20} className="text-emerald-600 dark:text-emerald-400" /> الفلاتر
        </h2>
        {(filters.specialty || filters.availability || filters.city) && (
            <button 
            onClick={() => setFilters({specialty: '', availability: false, city: ''})}
            className="text-xs text-red-500 font-bold hover:underline"
            >
            مسح الكل
            </button>
        )}
        </div>

        {/* Specialty Filter */}
        <div className="mb-8">
        <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">التخصص</h3>
        <div className="space-y-2">
            <button 
            onClick={() => setFilters({...filters, specialty: ''})}
            className={`w-full text-right px-3 py-2 rounded-xl text-sm font-bold transition-all ${filters.specialty === '' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
            >
            الكل
            </button>
            {Object.values(Specialty).map(spec => (
            <button
                key={spec}
                onClick={() => setFilters({...filters, specialty: spec})}
                className={`w-full text-right px-3 py-2 rounded-xl text-sm font-bold transition-all flex justify-between items-center ${filters.specialty === spec ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
            >
                {spec}
                {filters.specialty === spec && <Check size={14} />}
            </button>
            ))}
        </div>
        </div>

        {/* City Filter */}
        <div className="mb-8">
        <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">المدينة</h3>
        <select 
            value={filters.city}
            onChange={(e) => setFilters({...filters, city: e.target.value})}
            className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl p-3 text-sm font-bold text-gray-700 dark:text-white outline-none focus:border-emerald-500 transition-colors"
        >
            <option value="">كل المدن</option>
            <option value="القاهرة">القاهرة</option>
            <option value="الجيزة">الجيزة</option>
            <option value="الإسكندرية">الإسكندرية</option>
            <option value="المنصورة">المنصورة</option>
            <option value="طنطا">طنطا</option>
        </select>
        </div>

        {/* Availability Filter */}
        <div>
        <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">المواعيد</h3>
        <label className="flex items-center justify-between cursor-pointer group p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl transition-colors">
            <span className="text-gray-700 dark:text-gray-300 text-sm font-bold group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">متاح اليوم فقط</span>
            <div className="relative inline-block w-12 h-7 align-middle select-none transition duration-200 ease-in">
            <input 
                type="checkbox" 
                className="peer absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer checked:right-0 checked:border-emerald-500 transition-all duration-300 ease-in-out right-1 top-1 checked:translate-x-[-1.25rem]"
                checked={filters.availability}
                onChange={(e) => setFilters({...filters, availability: e.target.checked})}
            />
            <div className={`block overflow-hidden h-7 rounded-full cursor-pointer transition-colors ${filters.availability ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-slate-600'}`}></div>
            </div>
        </label>
        </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-28 pb-16 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Controls */}
        <div className="flex flex-col gap-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-white">نتائج البحث</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                         تم العثور على <span className="font-bold text-emerald-600 dark:text-emerald-400">{filteredDoctors.length}</span> طبيب مطابق لبحثك
                    </p>
                </div>

                <div className="flex gap-3">
                    {/* View Toggle */}
                    <div className="bg-white dark:bg-slate-800 p-1.5 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 flex items-center transition-colors">
                        <button 
                        onClick={() => setViewMode('list')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${viewMode === 'list' ? 'bg-gray-900 dark:bg-emerald-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                        >
                            <List size={18} />
                            <span className="hidden sm:inline">قائمة</span>
                        </button>
                        <button 
                        onClick={() => setViewMode('map')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${viewMode === 'map' ? 'bg-emerald-600 dark:bg-emerald-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                        >
                            <MapIcon size={18} />
                            <span className="hidden sm:inline">خريطة</span>
                        </button>
                    </div>

                    {/* Mobile Filter Toggle */}
                    <button 
                        onClick={() => setIsFiltersOpen(true)}
                        className="lg:hidden bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 px-4 py-2.5 rounded-2xl font-bold text-sm shadow-sm flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700"
                    >
                        <SlidersHorizontal size={18} /> تصفية
                        {(filters.specialty || filters.city || filters.availability) && (
                            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        )}
                    </button>
                    
                    {/* Desktop Filter Toggle */}
                     <button 
                        onClick={() => setIsDesktopFiltersVisible(!isDesktopFiltersVisible)}
                        className="hidden lg:flex bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 px-4 py-2.5 rounded-2xl font-bold text-sm shadow-sm items-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        {isDesktopFiltersVisible ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        {isDesktopFiltersVisible ? 'إخفاء الفلاتر' : 'إظهار الفلاتر'}
                    </button>
                </div>
            </div>
        </div>

        <div className="flex gap-8 items-start relative">
          
          {/* Desktop Sidebar Filters (Collapsible) */}
          <div className={`hidden lg:block transition-all duration-300 ease-in-out ${isDesktopFiltersVisible ? 'w-1/4 opacity-100' : 'w-0 opacity-0 overflow-hidden'}`}>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 sticky top-28 transition-colors">
               <FilterContent />
            </div>
          </div>

          {/* Results Area */}
          <div className={`flex-1 transition-all duration-300 ${isDesktopFiltersVisible ? 'w-3/4' : 'w-full'}`}>
            {viewMode === 'map' ? (
              /* Map View */
              <MapView 
                doctors={filteredDoctors} 
                onBook={onSelectDoctor} 
              />
            ) : (
              /* List View */
              filteredDoctors.length > 0 ? (
                  <div className={`grid gap-6 animate-fade-in ${isDesktopFiltersVisible ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-3 lg:grid-cols-4'}`}>
                    {filteredDoctors.map(doctor => (
                        <DoctorCard 
                        key={doctor.id} 
                        doctor={doctor} 
                        onBook={onSelectDoctor}
                        />
                    ))}
                  </div>
              ) : (
                  <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-[2rem] border border-dashed border-gray-200 dark:border-slate-700 animate-fade-in transition-colors">
                      <div className="bg-gray-50 dark:bg-slate-700 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                          <SearchX size={40} className="text-gray-400 dark:text-gray-500" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">مفيش دكاترة بالمواصفات دي</h3>
                      <p className="text-gray-500 dark:text-gray-400 mt-2">جرب تغير الفلاتر أو اختار تخصص تاني</p>
                      <button 
                        onClick={() => setFilters({specialty: '', availability: false, city: ''})}
                        className="mt-6 text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                      >
                          عرض كل الأطباء
                      </button>
                  </div>
              )
            )}
          </div>

        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isFiltersOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsFiltersOpen(false)}></div>
            <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-slate-900 rounded-t-[2.5rem] p-6 animate-slide-up shadow-2xl max-h-[85vh] overflow-y-auto border-t border-gray-100 dark:border-slate-800">
                <div className="w-12 h-1 bg-gray-200 dark:bg-slate-700 rounded-full mx-auto mb-6"></div>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-gray-900 dark:text-white">تصفية النتائج</h2>
                    <button onClick={() => setIsFiltersOpen(false)} className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400">
                        <X size={20} />
                    </button>
                </div>
                <FilterContent />
                <button 
                    onClick={() => setIsFiltersOpen(false)}
                    className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold mt-4 shadow-lg hover:bg-emerald-700"
                >
                    عرض النتائج ({filteredDoctors.length})
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
