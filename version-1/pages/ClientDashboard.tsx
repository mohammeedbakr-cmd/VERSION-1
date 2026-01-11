
import React, { useState, useEffect } from 'react';
import { Page, Pet, Appointment, Order, Prescription } from '../types';
import { MOCK_PETS } from '../constants';
import { 
  Calendar, Plus, Activity, Clock, MapPin, ShieldCheck, 
  Bell, ChevronLeft, Calculator, X,
  Scan, Sparkles, Utensils, Package, Truck, CheckCircle, CreditCard, Lightbulb, Camera, Settings, History, ArrowRight, FileText, Brain, Pill, ShoppingBag, ChefHat, Leaf, Mail, Smartphone, AlertCircle, Save, Edit2, Syringe, Trash2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface ClientDashboardProps {
  setPage: (page: Page) => void;
  appointments: Appointment[]; 
  orders: Order[];
  prescriptions: Prescription[];
  onDoctorClick?: (doctorName: string) => void; 
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ setPage, appointments, orders, prescriptions, onDoctorClick }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'settings'>('overview');
  
  // Modal States
  const [showBMICalculator, setShowBMICalculator] = useState(false);
  const [showBreedScanner, setShowBreedScanner] = useState(false);
  const [showCalorieCalc, setShowCalorieCalc] = useState(false);
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [showReportTranslator, setShowReportTranslator] = useState(false); 
  const [showDietPlanner, setShowDietPlanner] = useState(false); // New AI Feature
  
  // New: Prescription Modal Details
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);
  
  // Report Translator State
  const [reportText, setReportText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedReport, setTranslatedReport] = useState('');

  // Diet Planner State
  const [dietPetType, setDietPetType] = useState('كلب');
  const [dietWeight, setDietWeight] = useState('');
  const [dietActivity, setDietActivity] = useState('متوسط');
  const [dietFoodType, setDietFoodType] = useState('مختلط (دراي + منزلي)');
  const [isGeneratingDiet, setIsGeneratingDiet] = useState(false);
  const [dietPlan, setDietPlan] = useState('');

  // Passport Logic (Fixed Flip)
  const [flippedPassport, setFlippedPassport] = useState<string | null>(null);
  const [myPets, setMyPets] = useState<Pet[]>(MOCK_PETS);

  // New Pet Form State
  const [newPetName, setNewPetName] = useState('');
  const [newPetType, setNewPetType] = useState('كلب');
  const [newPetBreed, setNewPetBreed] = useState('');
  const [newPetAge, setNewPetAge] = useState('');
  const [newPetWeight, setNewPetWeight] = useState('');

  // BMI Calculator State (Scientific Logic)
  const [bmiPetType, setBmiPetType] = useState<'dog' | 'cat'>('dog');
  const [bmiWeight, setBmiWeight] = useState('');
  const [bmiResult, setBmiResult] = useState<{status: string; color: string; message: string} | null>(null);

  // Calorie Calculator State (Scientific Logic RER)
  const [calWeight, setCalWeight] = useState('');
  const [calResult, setCalResult] = useState<number | null>(null);

  // Breed Scanner State
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  // Settings State
  const [userName, setUserName] = useState('محمود');
  const [userEmail, setUserEmail] = useState('mahmoud@example.com');
  const [userPhone, setUserPhone] = useState('01000000000');
  
  // Notification Preferences
  const [notifPrefs, setNotifPrefs] = useState({
      email: true,
      sms: false,
      vaccines: true,
      offers: false
  });

  // Pet Editing State in Settings
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [editPetData, setEditPetData] = useState<Pet | null>(null);
  const [newHistoryRecord, setNewHistoryRecord] = useState({ date: '', diagnosis: '', doctor: '' });

  // Dynamic Tips
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const healthTips = [
    "تطعيم السعار ضروري سنوياً للكلاب والقطط للحفاظ على صحتهم.",
    "القطط تحتاج لشرب مياه نظيفة باستمرار، حاول استخدام نافورة مياه.",
    "لا تعطي الكلب شوكولاتة أبداً، فهي سامة جداً له.",
    "قص أظافر حيوانك بانتظام يمنع الإصابات ومشاكل المشي.",
    "الفحص الدوري كل 6 أشهر يكتشف الأمراض قبل تفاقمها."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
        setCurrentTipIndex((prev) => (prev + 1) % healthTips.length);
    }, 5000); 
    return () => clearInterval(interval);
  }, []);

  // --- Logic Functions ---

  const handleGenerateDiet = async () => {
      if(!dietWeight) return;
      setIsGeneratingDiet(true);
      setDietPlan(''); // Clear previous plan
      
      try {
          // Check if API key is present and valid (not default placeholder)
          const hasApiKey = process.env.API_KEY && process.env.API_KEY.length > 10;

          if (hasApiKey) {
              const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
              
              const prompt = `
                بصفتك خبير تغذية بيطرية، قم بإنشاء خطة وجبات ليوم واحد لحيوان أليف بهذه المواصفات:
                - النوع: ${dietPetType}
                - الوزن: ${dietWeight} كجم
                - النشاط: ${dietActivity}
                - نوع الطعام المفضل: ${dietFoodType}
                
                المخرجات المطلوبة (باللغة العربية وبتنسيق جذاب):
                1. عدد السعرات الحرارية المطلوبة.
                2. جدول الوجبات (فطار، غداء، عشاء) مع الكميات بالجرام.
                3. اقتراح منتج تجاري (دراي فود) مشهور يناسبه (مثل رويال كانين أو ميرا).
                4. نصيحة غذائية واحدة هامة.
                
                اجعل الرد مختصراً ومفيداً.
              `;
              
              // Correct usage of generateContent directly on models
              const response = await ai.models.generateContent({
                  model: 'gemini-3-flash-preview',
                  contents: prompt
              });
              
              if (response.text) {
                  setDietPlan(response.text);
              } else {
                  throw new Error("لم يتم استلام رد من النموذج");
              }
          } else {
              // Mock fallback for demo if no API key
              await new Promise(resolve => setTimeout(resolve, 2000));
              setDietPlan(`
                **احتياج الطاقة:** حوالي ${parseFloat(dietWeight) * 60} سعرة حرارية.
                
                **🥗 خطة الوجبات المقترحة:**
                - **الإفطار:** 50 جرام دراي فود (ينصح بـ Royal Canin Digestive).
                - **الغداء:** 100 جرام صدور دجاج مسلوقة مع قليل من الأرز والجزر.
                - **العشاء:** زبادي خالي الدسم أو 40 جرام دراي فود.
                
                **💡 نصيحة:** تأكد من توفر الماء النظيف دائماً، وتجنب إضافة أي توابل أو بصل للطعام المنزلي.
              `);
          }
      } catch (e) {
          console.error("Diet Plan Error:", e);
          setDietPlan("حدث خطأ أثناء إنشاء الخطة. يرجى التأكد من الاتصال بالإنترنت والمحاولة لاحقاً.");
      } finally {
          setIsGeneratingDiet(false);
      }
  };

  const handleTranslateReport = async () => {
      if(!reportText) return;
      setIsTranslating(true);
      setTranslatedReport('');
      
      try {
          const hasApiKey = process.env.API_KEY && process.env.API_KEY.length > 10;

          if (hasApiKey) {
              const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
              
              const prompt = `
                أنت خبير بيطري. قم بتبسيط هذا التقرير الطبي لمربي حيوان أليف لا يفهم المصطلحات الطبية.
                اشرح ماذا تعني النتائج وما هي الخطوات التالية المقترحة.
                التقرير: "${reportText}"
                
                الإجابة تكون باللهجة المصرية البسيطة والمطمئنة.
              `;
              
              const response = await ai.models.generateContent({
                  model: 'gemini-3-flash-preview',
                  contents: prompt
              });

              if (response.text) {
                  setTranslatedReport(response.text);
              } else {
                  throw new Error("No response text");
              }
          } else {
              // Mock fallback
              await new Promise(resolve => setTimeout(resolve, 2000));
              setTranslatedReport("بناءً على الكلام ده، يبدو أن فيه ارتفاع بسيط في كرات الدم البيضاء، وده معناه وجود التهاب بسيط. الدكتور كاتب مضاد حيوي ومضاد للالتهاب. ماتقلقش، الحالة مش خطيرة بس محتاجة التزام بالدواء لمدة 5 أيام.");
          }
      } catch (e) {
          console.error("Translation Error:", e);
          setTranslatedReport("حدث خطأ في التحليل. يرجى المحاولة لاحقاً.");
      } finally {
          setIsTranslating(false);
      }
  };

  const calculateBMI = () => {
    const weight = parseFloat(bmiWeight);
    if (!weight) return;

    // Simplified Body Condition Score Logic approximation
    let result = { status: 'وزن مثالي', color: 'text-emerald-600', message: 'ممتاز! استمر على نفس النظام الغذائي.' };

    if (bmiPetType === 'cat') {
      if (weight < 3) result = { status: 'نحيف', color: 'text-orange-500', message: 'يحتاج لزيادة كمية البروتين في وجباته.' };
      else if (weight > 6) result = { status: 'وزن زائد', color: 'text-red-500', message: 'ينصح بتقليل النشويات وزيادة الحركة.' };
    } else {
      if (weight < 5) result = { status: 'نحيف', color: 'text-orange-500', message: 'تأكد من خلوه من الطفيليات وزد السعرات.' }; // Small dog approx
      else if (weight > 40) result = { status: 'وزن زائد', color: 'text-red-500', message: 'خطر على المفاصل. يجب استشارة طبيب لعمل دايت.' }; // Large dog approx
    }
    setBmiResult(result);
  };

  const calculateCalories = () => {
      const weight = parseFloat(calWeight);
      if(!weight) return;
      // Scientific Formula: RER = 70 * (weight_kg ^ 0.75)
      const rer = 70 * Math.pow(weight, 0.75);
      // Maintenance factor approx 1.2 for neutered adults
      const mer = rer * 1.2;
      setCalResult(Math.round(mer));
  };

  const startBreedScan = () => {
    setScanning(true);
    // Simulate AI scanning process
    setTimeout(() => {
        setScanning(false);
        setScanResult('جولدن ريتريفر (Golden Retriever) - نسبة تطابق 95%');
    }, 2000);
  };

  const handleAddPet = (e: React.FormEvent) => {
    e.preventDefault();
    if(!newPetName || !newPetBreed) return;
    const newPet: Pet = {
        id: Date.now().toString(),
        name: newPetName,
        type: newPetType,
        breed: newPetBreed,
        age: newPetAge || 'أقل من سنة',
        weight: newPetWeight ? `${newPetWeight} كجم` : 'غير محدد',
        image: newPetType === 'قط' 
            ? 'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&q=80&w=300' 
            : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=300',
        lastCheckup: 'لم يتم بعد',
        nextVaccine: 'قريباً',
        medicalHistory: []
    };
    setMyPets([...myPets, newPet]);
    setShowAddPetModal(false);
    setNewPetName('');
    setNewPetBreed('');
    setNewPetAge('');
    setNewPetWeight('');
  };

  // Handle saving edits to a pet
  const handleSavePetEdits = () => {
      if (!editPetData || !editingPetId) return;
      setMyPets(prev => prev.map(p => p.id === editingPetId ? editPetData : p));
      setEditingPetId(null);
      setEditPetData(null);
  };

  // Handle adding a record to pet history
  const handleAddHistoryRecord = () => {
      if (!editPetData || !newHistoryRecord.date || !newHistoryRecord.diagnosis) return;
      
      const updatedHistory = [...(editPetData.medicalHistory || []), newHistoryRecord];
      setEditPetData({ ...editPetData, medicalHistory: updatedHistory });
      
      setNewHistoryRecord({ date: '', diagnosis: '', doctor: '' });
  };

  // Mock Shop Action
  const handleBuyMeds = () => {
      alert("تم إضافة الأدوية إلى سلة المشتريات بنجاح! (محاكاة)");
      setPage(Page.SHOP);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-24 pb-12 animate-fade-in transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">أهلاً، {userName} 👋</h1>
            <p className="text-gray-500 dark:text-gray-400 font-medium">إليك ملخص صحة حيواناتك اليوم</p>
          </div>
          <div className="flex gap-3">
            <button 
                onClick={() => setActiveTab(activeTab === 'overview' ? 'settings' : 'overview')}
                className={`p-3 rounded-xl shadow-sm transition-all relative group ${activeTab === 'settings' ? 'bg-gray-900 text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:shadow-md'}`}
            >
               <Settings size={20} />
            </button>
            <button className="p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm hover:shadow-md transition-all text-gray-600 dark:text-gray-300 relative group">
               <Bell size={20} />
               {prescriptions.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-800"></span>}
            </button>
            <button 
                onClick={() => setPage(Page.SEARCH)}
                className="bg-gray-900 dark:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-600 dark:hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-lg shadow-gray-200 dark:shadow-none"
            >
              <Plus size={18} />
              حجز جديد
            </button>
          </div>
        </div>

        {activeTab === 'overview' ? (
            <>
                {/* Dynamic Health Tips */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2rem] p-8 text-white relative overflow-hidden transition-all duration-500 mb-10 shadow-lg">
                    <div className="relative z-10 flex flex-col justify-center">
                        <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                            <Lightbulb size={24} className="text-yellow-300 animate-pulse" /> 
                            معلومة بيطرية 💡
                        </h3>
                        <p key={currentTipIndex} className="opacity-90 max-w-2xl leading-relaxed text-base font-medium animate-fade-in">
                            {healthTips[currentTipIndex]}
                        </p>
                    </div>
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <div className="lg:col-span-2 space-y-8">
                    
                    {/* Passport Section */}
                    <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <CreditCard className="text-emerald-500" /> جواز السفر الرقمي
                    </h2>
                    <button onClick={() => setShowAddPetModal(true)} className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-slate-800 px-3 py-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-slate-700 transition-colors">
                        + إضافة حيوان
                    </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                    {myPets.map((pet) => (
                        <div 
                            key={pet.id} 
                            className="relative w-full h-64 perspective cursor-pointer group"
                            onClick={() => setFlippedPassport(flippedPassport === pet.id ? null : pet.id)}
                        >
                            <div className={`relative w-full h-full duration-700 preserve-3d transition-all transform ${flippedPassport === pet.id ? '[transform:rotateY(180deg)]' : ''}`} style={{ transformStyle: 'preserve-3d' }}>
                                {/* Front Side */}
                                <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-emerald-600 to-teal-800 rounded-[2rem] p-6 text-white shadow-xl overflow-hidden border border-emerald-500/50" style={{ backfaceVisibility: 'hidden' }}>
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl"></div>
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div className="flex items-center gap-1">
                                            <ShieldCheck size={18} />
                                            <span className="text-xs font-bold tracking-widest uppercase">Pet Passport</span>
                                        </div>
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg" alt="Chip" className="w-8 h-8 opacity-50 invert" />
                                    </div>
                                    <div className="flex items-center gap-4 relative z-10 mt-6">
                                        <img src={pet.image} alt={pet.name} className="w-20 h-20 rounded-xl object-cover border-2 border-emerald-300/50 shadow-md" />
                                        <div>
                                            <h3 className="text-2xl font-black">{pet.name}</h3>
                                            <p className="text-emerald-100 text-sm">{pet.breed}</p>
                                            <div className="flex gap-2 mt-2">
                                                <span className="bg-white/20 px-2 py-0.5 rounded text-[10px]">{pet.age}</span>
                                                <span className="bg-white/20 px-2 py-0.5 rounded text-[10px]">{pet.weight}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end z-10">
                                        <div className="text-[10px] opacity-70">
                                            <p>ID: {pet.id.toUpperCase()}</p>
                                            <p>EXP: 12/28</p>
                                        </div>
                                        <p className="text-xs font-bold bg-white text-emerald-800 px-3 py-1 rounded-full animate-pulse">اضغط للتفاصيل</p>
                                    </div>
                                </div>

                                {/* Back Side */}
                                <div className="absolute w-full h-full backface-hidden [transform:rotateY(180deg)] bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-xl border border-gray-200 dark:border-slate-600 flex flex-col justify-between" style={{ backfaceVisibility: 'hidden' }}>
                                    <div className="text-center">
                                        <h3 className="font-bold text-gray-900 dark:text-white mb-2">السجل الطبي</h3>
                                        <div className="h-24 overflow-y-auto text-right space-y-2 pr-2 scrollbar-hide">
                                            {pet.medicalHistory && pet.medicalHistory.length > 0 ? (
                                                pet.medicalHistory.map((rec, i) => (
                                                    <div key={i} className="text-xs bg-gray-50 dark:bg-slate-700 p-2 rounded-lg">
                                                        <span className="text-emerald-600 font-bold">{rec.date}</span>: {rec.diagnosis}
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-xs text-gray-400">لا يوجد سجل سابق</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm border-b border-gray-100 dark:border-slate-700 pb-1">
                                            <span className="text-gray-500 dark:text-gray-400">آخر كشف</span>
                                            <span className="font-bold dark:text-white">{pet.lastCheckup}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">التطعيم القادم</span>
                                            <span className="font-bold text-orange-500">{pet.nextVaccine}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    </div>

                    {/* Prescriptions Section (NEW) */}
                    <div className="pt-8 border-t border-gray-100 dark:border-slate-800">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                            <Pill className="text-teal-500" /> الروشيتات الطبية (E-Prescriptions)
                        </h2>
                        
                        <div className="grid gap-6">
                            {prescriptions.length > 0 ? (
                                prescriptions.map(rx => (
                                    <div key={rx.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm relative overflow-hidden">
                                        <div className="absolute top-0 left-0 h-full w-1.5 bg-teal-500"></div>
                                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                            <div>
                                                <h3 className="font-black text-lg text-gray-900 dark:text-white mb-1">{rx.doctorName}</h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 font-bold mb-3">{rx.date} - للمريض: {rx.patientName}</p>
                                                {rx.diagnosis && <p className="text-xs bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 px-3 py-1 rounded-full inline-block font-bold mb-3">التشخيص: {rx.diagnosis}</p>}
                                                
                                                <div className="space-y-2 mt-2">
                                                    {rx.medications.map((med, i) => (
                                                        <div key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-teal-400"></div>
                                                            <span className="font-bold">{med.name}</span>
                                                            <span className="text-gray-400 text-xs">({med.dosage})</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                {rx.notes && <p className="text-xs text-gray-400 mt-4 italic">" {rx.notes} "</p>}
                                            </div>
                                            
                                            <button 
                                                onClick={handleBuyMeds}
                                                className="bg-gray-900 dark:bg-teal-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-teal-600 dark:hover:bg-teal-700 transition-colors flex items-center gap-2 text-sm w-full sm:w-auto justify-center"
                                            >
                                                <ShoppingBag size={16}/> شراء الأدوية من المتجر
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-400 text-sm bg-gray-50 dark:bg-slate-800 rounded-2xl">لا توجد روشيتات حالياً</div>
                            )}
                        </div>
                    </div>

                    {/* Smart Lab Section */}
                    <div className="pt-8 border-t border-gray-100 dark:border-slate-800">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                        <Sparkles className="text-emerald-500" /> المختبر الذكي (AI Lab)
                    </h2>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div onClick={() => setShowDietPlanner(true)} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-green-500 to-emerald-600 text-white flex items-center justify-center rounded-bl-2xl font-bold text-[10px]">NEW</div>
                            <div className="bg-green-50 dark:bg-green-900/30 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-green-600 dark:text-green-400 group-hover:bg-green-600 group-hover:text-white transition-colors">
                                <ChefHat size={24} />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">مخطط التغذية</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">جدول وجبات ذكي.</p>
                        </div>

                        <div onClick={() => setShowReportTranslator(true)} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden">
                            <div className="bg-pink-50 dark:bg-pink-900/30 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-pink-600 dark:text-pink-400 group-hover:bg-pink-600 group-hover:text-white transition-colors">
                                <FileText size={24} />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">مترجم التقارير</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">شرح مبسط للتحاليل.</p>
                        </div>

                        <div onClick={() => setShowBMICalculator(true)} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group">
                            <div className="bg-blue-50 dark:bg-blue-900/30 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <Activity size={24} />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">الوزن المثالي</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">تحليل الحالة (BCS).</p>
                        </div>
                        
                        <div onClick={() => setShowBreedScanner(true)} className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group">
                            <div className="bg-purple-50 dark:bg-purple-900/30 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                                <Scan size={24} />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">فحص السلالة</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">التعرف على السلالة.</p>
                        </div>
                    </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Appointments */}
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <Calendar className="text-emerald-500" /> المواعيد القادمة
                    </h2>
                    
                    <div className="space-y-4">
                        {appointments.filter(a => a.status === 'upcoming').length > 0 ? (
                            appointments.filter(a => a.status === 'upcoming').map((apt) => (
                                <div 
                                    key={apt.id} 
                                    className="p-4 rounded-2xl border bg-emerald-50/50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800 animate-fade-in cursor-pointer hover:bg-emerald-100/50 dark:hover:bg-emerald-900/40 transition-colors group"
                                    onClick={() => onDoctorClick && onDoctorClick(apt.doctorName)}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                {apt.doctorName}
                                                <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-emerald-500" />
                                            </h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{apt.doctorSpecialty}</p>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">قادم</span>
                                    </div>
                                    <div className="space-y-2 text-xs font-bold text-gray-600 dark:text-gray-300">
                                        <div className="flex items-center gap-2"><Clock size={14} /> {apt.date} - {apt.time}</div>
                                        <div className="flex items-center gap-2"><MapPin size={14} /> {apt.location}</div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-400 text-sm">لا توجد مواعيد قادمة</div>
                        )}
                    </div>

                    <button onClick={() => setPage(Page.SEARCH)} className="w-full mt-6 py-3 text-sm text-gray-500 dark:text-gray-400 font-bold hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center justify-center gap-1 transition-colors">
                        عرض كل السجل <ChevronLeft size={16} />
                    </button>
                    </div>

                    {/* Orders */}
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <Package className="text-blue-500" /> تتبع الطلبات
                    </h2>
                    
                    {orders.length > 0 ? (
                        <div className="space-y-6">
                            {orders.map(order => (
                                <div key={order.id} className="bg-blue-50 dark:bg-blue-900/10 rounded-2xl p-4 border border-blue-100 dark:border-blue-800 animate-fade-in">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">رقم الطلب #{order.id.slice(-4)}</p>
                                            <p className="font-bold text-gray-900 dark:text-white text-xs mt-1 line-clamp-1">{order.items.join(', ')}</p>
                                        </div>
                                        <span className="bg-blue-200 dark:bg-blue-800 text-blue-700 dark:text-blue-200 text-[10px] font-bold px-2 py-1 rounded-lg">
                                            {order.status === 'processing' ? 'جاري التحضير' : 'جاري التوصيل'}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center justify-between text-xs text-gray-400 mt-2 relative">
                                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 dark:bg-gray-700 -z-10"></div>
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-sm"><CheckCircle size={12} /></div>
                                        </div>
                                        <div className="flex flex-col items-center gap-1">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm ${order.status !== 'processing' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700'}`}>
                                                <Truck size={12} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-400 text-sm">لا توجد طلبات نشطة</div>
                    )}
                    
                    <button onClick={() => setPage(Page.SHOP)} className="w-full mt-4 text-xs text-gray-500 hover:text-blue-600 font-bold">الذهاب للمتجر</button>
                    </div>
                </div>
                </div>
            </>
        ) : (
            // --- SETTINGS TAB ---
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
                {/* Account Settings */}
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Settings className="text-gray-400" /> إعدادات الحساب
                        </h2>
                        <button onClick={() => setActiveTab('overview')} className="text-gray-400 hover:text-emerald-500">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-500 mb-2">الاسم</label>
                                <input 
                                    type="text" 
                                    value={userName} 
                                    onChange={(e) => setUserName(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors" 
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-bold text-gray-500 mb-2">البريد الإلكتروني</label>
                                <input 
                                    type="email" 
                                    value={userEmail} 
                                    onChange={(e) => setUserEmail(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-500 mb-2">رقم الهاتف</label>
                                <input 
                                    type="text" 
                                    value={userPhone} 
                                    onChange={(e) => setUserPhone(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors" 
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notification Preferences */}
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <Bell className="text-gray-400" /> التنبيهات والإشعارات
                    </h2>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-xl">
                            <div className="flex items-center gap-3">
                                <Mail size={20} className="text-blue-500" />
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white text-sm">إشعارات البريد الإلكتروني</p>
                                    <p className="text-xs text-gray-500">تلقي تأكيدات الحجز والفواتير</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setNotifPrefs({...notifPrefs, email: !notifPrefs.email})}
                                className={`w-12 h-6 rounded-full relative transition-colors ${notifPrefs.email ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifPrefs.email ? 'left-1' : 'right-1'}`}></div>
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-xl">
                            <div className="flex items-center gap-3">
                                <Smartphone size={20} className="text-purple-500" />
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white text-sm">رسائل نصية (SMS)</p>
                                    <p className="text-xs text-gray-500">تذكير بمواعيد الكشف قبلها بساعة</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setNotifPrefs({...notifPrefs, sms: !notifPrefs.sms})}
                                className={`w-12 h-6 rounded-full relative transition-colors ${notifPrefs.sms ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifPrefs.sms ? 'left-1' : 'right-1'}`}></div>
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-xl">
                            <div className="flex items-center gap-3">
                                <Syringe size={20} className="text-orange-500" />
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white text-sm">تذكير التطعيمات</p>
                                    <p className="text-xs text-gray-500">إشعار تلقائي عند اقتراب موعد التطعيم</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setNotifPrefs({...notifPrefs, vaccines: !notifPrefs.vaccines})}
                                className={`w-12 h-6 rounded-full relative transition-colors ${notifPrefs.vaccines ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifPrefs.vaccines ? 'left-1' : 'right-1'}`}></div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Pet Management Section */}
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <ShieldCheck className="text-gray-400" /> إدارة ملفات الحيوانات
                        </h2>
                        <button onClick={() => setShowAddPetModal(true)} className="text-emerald-600 text-xs font-bold hover:underline">+ إضافة حيوان</button>
                    </div>

                    {editingPetId ? (
                        <div className="bg-gray-50 dark:bg-slate-900 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 animate-fade-in">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-900 dark:text-white">تعديل بيانات: {editPetData?.name}</h3>
                                <button onClick={() => {setEditingPetId(null); setEditPetData(null);}} className="text-gray-400 hover:text-red-500"><X size={18}/></button>
                            </div>
                            
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 block mb-1">الوزن الحالي</label>
                                    <input 
                                        type="text" 
                                        value={editPetData?.weight} 
                                        onChange={(e) => setEditPetData(editPetData ? {...editPetData, weight: e.target.value} : null)}
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 block mb-1">التطعيم القادم</label>
                                    <input 
                                        type="text" 
                                        value={editPetData?.nextVaccine} 
                                        onChange={(e) => setEditPetData(editPetData ? {...editPetData, nextVaccine: e.target.value} : null)}
                                        className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                                    />
                                </div>
                            </div>

                            <div className="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">
                                <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2"><History size={16}/> إضافة سجل طبي جديد</h4>
                                <div className="grid md:grid-cols-3 gap-2">
                                    <input 
                                        type="date" 
                                        className="p-2 rounded-lg border text-xs font-bold dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                                        value={newHistoryRecord.date}
                                        onChange={(e) => setNewHistoryRecord({...newHistoryRecord, date: e.target.value})}
                                    />
                                    <input 
                                        type="text" 
                                        placeholder="التشخيص / التطعيم" 
                                        className="p-2 rounded-lg border text-xs font-bold dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                                        value={newHistoryRecord.diagnosis}
                                        onChange={(e) => setNewHistoryRecord({...newHistoryRecord, diagnosis: e.target.value})}
                                    />
                                    <button 
                                        onClick={handleAddHistoryRecord}
                                        className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 p-2 rounded-lg text-xs font-bold hover:bg-emerald-200 transition-colors"
                                    >
                                        + إضافة للسجل
                                    </button>
                                </div>
                                {/* History Preview */}
                                {editPetData?.medicalHistory && editPetData.medicalHistory.length > 0 && (
                                    <div className="mt-3 max-h-32 overflow-y-auto space-y-2">
                                        {editPetData.medicalHistory.map((rec, i) => (
                                            <div key={i} className="flex justify-between text-xs bg-white dark:bg-slate-800 p-2 rounded-lg border border-gray-100 dark:border-slate-700">
                                                <span className="font-bold text-gray-500">{rec.date}</span>
                                                <span className="text-gray-700 dark:text-gray-300">{rec.diagnosis}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button onClick={handleSavePetEdits} className="w-full mt-6 bg-gray-900 dark:bg-emerald-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors">
                                <Save size={18}/> حفظ التعديلات
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {myPets.map(pet => (
                                <div key={pet.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-700">
                                    <div className="flex items-center gap-4">
                                        <img src={pet.image} alt={pet.name} className="w-12 h-12 rounded-xl object-cover" />
                                        <div>
                                            <h4 className="font-bold text-gray-900 dark:text-white">{pet.name}</h4>
                                            <p className="text-xs text-gray-500">{pet.breed} • {pet.age}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => {setEditingPetId(pet.id); setEditPetData(pet);}}
                                            className="p-2 bg-white dark:bg-slate-800 rounded-lg text-gray-500 hover:text-blue-500 border border-gray-200 dark:border-slate-600 transition-colors"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="pt-6">
                    <button className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg flex items-center justify-center gap-2">
                        <CheckCircle size={20} /> حفظ كافة التغييرات
                    </button>
                </div>
            </div>
        )}

        {/* --- MODALS --- */}

        {/* NEW: Diet Planner Modal */}
        {showDietPlanner && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 w-full max-w-lg shadow-2xl animate-fade-in-up border border-gray-200 dark:border-slate-700 relative max-h-[90vh] overflow-y-auto">
                    <button onClick={() => {setShowDietPlanner(false); setDietPlan('');}} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={20}/></button>
                    
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600"><ChefHat size={32}/></div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white">مخطط التغذية الذكي (AI)</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">احصل على خطة وجبات يومية مخصصة لحيوانك.</p>
                    </div>

                    {!dietPlan ? (
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <select value={dietPetType} onChange={e => setDietPetType(e.target.value)} className="w-1/3 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl font-bold dark:text-white border border-gray-200 dark:border-slate-600">
                                    <option value="كلب">كلب</option>
                                    <option value="قط">قط</option>
                                </select>
                                <input 
                                    type="number" 
                                    placeholder="الوزن (كجم)" 
                                    value={dietWeight} 
                                    onChange={e => setDietWeight(e.target.value)} 
                                    className="w-2/3 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl font-bold dark:text-white border border-gray-200 dark:border-slate-600"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-2">مستوى النشاط</label>
                                <div className="flex gap-2">
                                    {['منخفض', 'متوسط', 'عالي'].map(level => (
                                        <button 
                                            key={level}
                                            onClick={() => setDietActivity(level)}
                                            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${dietActivity === level ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300'}`}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-2">نوع الأكل المفضل</label>
                                <select value={dietFoodType} onChange={e => setDietFoodType(e.target.value)} className="w-full p-3 bg-gray-50 dark:bg-slate-700 rounded-xl font-bold dark:text-white border border-gray-200 dark:border-slate-600">
                                    <option value="دراي فود فقط">دراي فود فقط</option>
                                    <option value="أكل منزلي (فريش)">أكل منزلي (فريش)</option>
                                    <option value="مختلط (دراي + منزلي)">مختلط (دراي + منزلي)</option>
                                </select>
                            </div>

                            <button 
                                onClick={handleGenerateDiet} 
                                disabled={!dietWeight || isGeneratingDiet}
                                className={`w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors mt-2 flex items-center justify-center gap-2 ${isGeneratingDiet ? 'opacity-70 cursor-wait' : ''}`}
                            >
                                {isGeneratingDiet ? 'جاري إعداد الخطة...' : 'إنشاء جدول الوجبات'}
                                {!isGeneratingDiet && <Sparkles size={18} />}
                            </button>
                        </div>
                    ) : (
                        <div className="animate-fade-in">
                            <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-2xl border border-green-100 dark:border-green-900/30 text-right mb-4 max-h-64 overflow-y-auto scrollbar-hide">
                                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-loose whitespace-pre-line font-medium">
                                    {dietPlan}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setPage(Page.SHOP)} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors shadow-lg flex items-center justify-center gap-2 text-sm">
                                    <ShoppingBag size={16}/> اشتري الطعام المقترح
                                </button>
                                <button onClick={() => setDietPlan('')} className="bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 px-4 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors">
                                    إعادة
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Add Pet Modal */}
        {showAddPetModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 w-full max-w-md shadow-2xl animate-fade-in-up border border-gray-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-black text-gray-900 dark:text-white">إضافة حيوان جديد</h3>
                        <button onClick={() => setShowAddPetModal(false)}><X size={20} className="text-gray-400" /></button>
                    </div>
                    <form onSubmit={handleAddPet} className="space-y-4">
                        <input type="text" placeholder="اسم الحيوان" value={newPetName} onChange={e => setNewPetName(e.target.value)} className="w-full p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border-none font-bold text-gray-900 dark:text-white" required />
                        <div className="flex gap-2">
                             <select value={newPetType} onChange={e => setNewPetType(e.target.value)} className="w-1/2 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl font-bold dark:text-white">
                                <option value="كلب">كلب</option>
                                <option value="قط">قط</option>
                            </select>
                            <input type="text" placeholder="السلالة" value={newPetBreed} onChange={e => setNewPetBreed(e.target.value)} className="w-1/2 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border-none font-bold text-gray-900 dark:text-white" required />
                        </div>
                        <div className="flex gap-2">
                             <input type="text" placeholder="العمر" value={newPetAge} onChange={e => setNewPetAge(e.target.value)} className="w-1/2 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border-none font-bold text-gray-900 dark:text-white" />
                             <input type="number" placeholder="الوزن (كجم)" value={newPetWeight} onChange={e => setNewPetWeight(e.target.value)} className="w-1/2 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border-none font-bold text-gray-900 dark:text-white" />
                        </div>
                        <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors">حفظ البيانات</button>
                    </form>
                </div>
            </div>
        )}

        {/* BMI Calculator Modal */}
        {showBMICalculator && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 w-full max-w-sm shadow-2xl animate-fade-in-up border border-gray-200 dark:border-slate-700 text-center">
                    <button onClick={() => setShowBMICalculator(false)} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600"><Activity size={32}/></div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4">حاسبة الوزن (Body Score)</h3>
                    
                    <div className="flex gap-2 mb-4 justify-center">
                        <button onClick={() => setBmiPetType('dog')} className={`px-4 py-2 rounded-xl font-bold ${bmiPetType === 'dog' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 dark:text-gray-300'}`}>كلب</button>
                        <button onClick={() => setBmiPetType('cat')} className={`px-4 py-2 rounded-xl font-bold ${bmiPetType === 'cat' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 dark:text-gray-300'}`}>قط</button>
                    </div>
                    
                    <input 
                        type="number" 
                        placeholder="الوزن الحالي (كجم)" 
                        value={bmiWeight} 
                        onChange={e => setBmiWeight(e.target.value)} 
                        className="w-full p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border-none font-bold text-center text-lg mb-4 dark:text-white"
                    />
                    
                    <button onClick={calculateBMI} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors mb-4">تحليل الحالة</button>
                    
                    {bmiResult && (
                        <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-xl">
                            <p className={`text-lg font-black ${bmiResult.color}`}>{bmiResult.status}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{bmiResult.message}</p>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Calorie Calculator Modal */}
        {showCalorieCalc && (
             <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 w-full max-w-sm shadow-2xl animate-fade-in-up border border-gray-200 dark:border-slate-700 text-center">
                    <button onClick={() => setShowCalorieCalc(false)} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
                    <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-600"><Utensils size={32}/></div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4">حاسبة السعرات (RER)</h3>
                    
                    <input 
                        type="number" 
                        placeholder="الوزن (كجم)" 
                        value={calWeight} 
                        onChange={e => setCalWeight(e.target.value)} 
                        className="w-full p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border-none font-bold text-center text-lg mb-4 dark:text-white"
                    />
                    
                    <button onClick={calculateCalories} className="w-full bg-orange-600 text-white py-3 rounded-xl font-bold hover:bg-orange-700 transition-colors mb-4">احسب الاحتياج اليومي</button>
                    
                    {calResult && (
                        <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-xl">
                            <p className="text-3xl font-black text-gray-900 dark:text-white">{calResult}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">سعرة حرارية / يومياً (تقريباً)</p>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Breed Scanner Modal */}
        {showBreedScanner && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 w-full max-w-md shadow-2xl animate-fade-in-up border border-gray-200 dark:border-slate-700 text-center">
                    <button onClick={() => {setShowBreedScanner(false); setScanResult(null);}} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
                    <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-600"><Scan size={32}/></div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">فحص السلالة بالذكاء الاصطناعي</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">قم برفع صورة لحيوانك وسيقوم النظام بتحديد سلالته.</p>
                    
                    <div className="border-2 border-dashed border-gray-200 dark:border-slate-600 rounded-2xl h-48 flex flex-col items-center justify-center mb-6 bg-gray-50 dark:bg-slate-900 cursor-pointer hover:border-purple-500 transition-colors" onClick={startBreedScan}>
                        {scanning ? (
                            <div className="flex flex-col items-center">
                                <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                                <span className="text-sm font-bold text-purple-600">جاري التحليل...</span>
                            </div>
                        ) : scanResult ? (
                            <div className="text-center p-4">
                                <p className="text-green-600 dark:text-green-400 font-black text-lg mb-1">النتيجة:</p>
                                <p className="text-gray-800 dark:text-white font-bold">{scanResult}</p>
                            </div>
                        ) : (
                            <>
                                <Camera size={32} className="text-gray-400 mb-2"/>
                                <span className="text-gray-500 dark:text-gray-400 text-sm font-bold">اضغط لالتقاط صورة</span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Report Translator Modal */}
        {showReportTranslator && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 w-full max-w-lg shadow-2xl animate-fade-in-up border border-gray-200 dark:border-slate-700 text-center relative">
                    <button onClick={() => {setShowReportTranslator(false); setReportText(''); setTranslatedReport('');}} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
                    
                    <div className="w-16 h-16 bg-pink-100 dark:bg-pink-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-pink-600"><Brain size={32}/></div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">مترجم التقارير الطبية (AI)</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-sm mx-auto">مش فاهم نتيجة التحليل؟ اكتب الكلام المكتوب في التقرير هنا، والذكاء الاصطناعي هيشرحلك ببساطة.</p>
                    
                    <textarea 
                        className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 h-32 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-pink-500 mb-4 text-sm"
                        placeholder="مثال: WBC 20.5 (High), RBC 5.0 (Normal)..."
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                    ></textarea>

                    <button 
                        onClick={handleTranslateReport} 
                        disabled={!reportText || isTranslating}
                        className={`w-full bg-pink-600 text-white py-3 rounded-xl font-bold hover:bg-pink-700 transition-colors mb-6 flex items-center justify-center gap-2 ${isTranslating ? 'opacity-70 cursor-wait' : ''}`}
                    >
                        {isTranslating ? 'جاري التحليل...' : 'ترجمة وتبسيط'}
                        {!isTranslating && <Sparkles size={18} />}
                    </button>

                    {translatedReport && (
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl text-right border border-emerald-100 dark:border-emerald-900/30">
                            <h4 className="font-bold text-emerald-800 dark:text-emerald-400 mb-2 flex items-center gap-2"><Lightbulb size={16}/> الشرح المبسط:</h4>
                            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{translatedReport}</p>
                        </div>
                    )}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default ClientDashboard;
