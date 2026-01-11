
import React, { useState, useEffect } from 'react';
import { Page, Appointment, Prescription } from '../types';
import { 
    Calendar, Clock, User, Check, X, DollarSign, Activity, 
    TrendingUp, Filter, MapPin, Search, MoreHorizontal, 
    Bell, ChevronLeft, Stethoscope, AlertCircle, FilePlus, PauseCircle, Mic, EyeOff, Eye,
    Users, Briefcase, FileText, ChevronRight, Settings, Phone, CalendarDays, Wallet, Star, PieChart, HelpCircle, Mail, MessageSquare, Plus, CheckCircle, Video, FileBarChart, Download, Pill, Trash2, Save, History as HistoryIcon, Syringe, FileClock, Sparkles, Loader2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DoctorDashboardProps {
  setPage: (page: Page) => void;
  initialTab?: 'overview' | 'patients' | 'financial' | 'schedule' | 'settings' | 'support';
  requests: Appointment[];
  appointments: Appointment[];
  onAction: (id: string, action: 'accept' | 'reject') => void;
  onAddPrescription: (prescription: Prescription) => void;
}

// Enhanced Mock Data with History
const PATIENTS_DB = [
    { 
        id: 'p1', 
        name: 'أحمد سعيد', 
        pet: 'لولو (قطة)', 
        age: '2 سنة', 
        lastVisit: '2024-10-20', 
        condition: 'التهاب أذن', 
        status: 'active',
        medicalHistory: [
            { date: '2024-10-20', diagnosis: 'التهاب أذن وسطى', treatment: 'قطرة أذن مرتين يومياً + مضاد حيوي' },
            { date: '2024-05-10', diagnosis: 'تطعيم سنوي', treatment: 'تم إعطاء التطعيم الرباعي' }
        ]
    },
    { 
        id: 'p2', 
        name: 'منى زكي', 
        pet: 'روكي (كلب)', 
        age: '4 سنوات', 
        lastVisit: '2024-10-15', 
        condition: 'تطعيم دوري', 
        status: 'completed',
        medicalHistory: [
            { date: '2024-10-15', diagnosis: 'فحص دوري + تطعيم', treatment: 'تطعيم الثماني + ديدان' },
            { date: '2023-11-02', diagnosis: 'جرح سطحي بالقدم', treatment: 'تطهير ومرهم مضاد حيوي' }
        ]
    },
    { 
        id: 'p3', 
        name: 'كريم عادل', 
        pet: 'سمسم (قط)', 
        age: 'سنة', 
        lastVisit: '2024-10-25', 
        condition: 'فحص عام', 
        status: 'completed',
        medicalHistory: [
            { date: '2024-10-25', diagnosis: 'فحص عام للاطمئنان', treatment: 'صحة ممتازة - لا يوجد علاج' }
        ]
    },
    { 
        id: 'p4', 
        name: 'نادية مصطفى', 
        pet: 'بيلا (كلب)', 
        age: '3 شهور', 
        lastVisit: '2024-10-25', 
        condition: 'بارفو', 
        status: 'critical',
        medicalHistory: [
            { date: '2024-10-25', diagnosis: 'اشتباه بارفو فيروس', treatment: 'بدء بروتوكول المحاليل + مضاد للقيء' }
        ]
    },
    { 
        id: 'p5', 
        name: 'عمر شريف', 
        pet: 'موكا (قط)', 
        age: '5 سنوات', 
        lastVisit: '2024-10-24', 
        condition: 'مشاكل كلى', 
        status: 'active',
        medicalHistory: [
            { date: '2024-10-24', diagnosis: 'قصور كلوي مزمن (بداية)', treatment: 'تغيير النظام الغذائي (Renal Food) + مكملات' },
            { date: '2024-08-12', diagnosis: 'فقدان شهية', treatment: 'فيتامينات وفاتح شهية' }
        ]
    },
];

const TRANSACTIONS = [
    { id: 'TRX-9921', date: '2024-10-25', patient: 'أحمد سعيد', type: 'كشف عيادة', amount: 450, status: 'paid' },
    { id: 'TRX-9922', date: '2024-10-25', patient: 'منى زكي', type: 'طوارئ', amount: 600, status: 'paid' },
    { id: 'TRX-9923', date: '2024-10-24', patient: 'كريم عادل', type: 'تطعيم', amount: 250, status: 'paid' },
    { id: 'TRX-9924', date: '2024-10-24', patient: 'نادية مصطفى', type: 'حجز أونلاين', amount: 450, status: 'pending' },
];

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ setPage, initialTab = 'overview', requests, appointments, onAction, onAddPrescription }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [focusMode, setFocusMode] = useState(false);
  const [patients, setPatients] = useState(PATIENTS_DB);
  const [transactions, setTransactions] = useState(TRANSACTIONS);

  // Modal States
  const [activeModal, setActiveModal] = useState<'none' | 'newFile' | 'invoice' | 'message' | 'appointment' | 'prescription'>('none');
  
  // Patient Details Side Panel State
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [newHistoryDiagnosis, setNewHistoryDiagnosis] = useState('');
  const [newHistoryTreatment, setNewHistoryTreatment] = useState('');
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);

  // Forms State
  const [newPatientName, setNewPatientName] = useState('');
  const [newPetName, setNewPetName] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoicePatient, setInvoicePatient] = useState('');
  const [messageText, setMessageText] = useState('');

  // Prescription Form State
  const [rxPatientName, setRxPatientName] = useState('');
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxNotes, setRxNotes] = useState('');
  const [currentMed, setCurrentMed] = useState({ name: '', dosage: '', notes: '' });
  const [medList, setMedList] = useState<{ name: string; dosage: string; notes: string }[]>([]);

  // Settings State
  const [clinicName, setClinicName] = useState('عيادة الرحمة البيطرية');
  const [examPrice, setExamPrice] = useState('450');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Support State
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  // Patient Search
  const [patientSearch, setPatientSearch] = useState('');

  useEffect(() => {
      if(initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  const handleSupportSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(!supportMessage) return;
      setSupportSent(true);
      setTimeout(() => {
          setSupportSent(false);
          setSupportMessage('');
      }, 3000);
  };

  // --- Modal Handlers ---
  const handleCreateFile = () => {
      if(!newPatientName || !newPetName) return;
      const newPatient = {
          id: `p${Date.now()}`,
          name: newPatientName,
          pet: `${newPetName} (جديد)`,
          age: '-',
          lastVisit: new Date().toLocaleDateString('en-CA'),
          condition: 'فحص أولي',
          status: 'active',
          medicalHistory: []
      };
      setPatients([newPatient, ...patients]);
      setActiveModal('none');
      setNewPatientName('');
      setNewPetName('');
  };

  const handleCreateInvoice = () => {
      if(!invoiceAmount || !invoicePatient) return;
      const newTrx = {
          id: `TRX-${Date.now().toString().slice(-4)}`,
          date: new Date().toLocaleDateString('en-CA'),
          patient: invoicePatient,
          type: 'فاتورة يدوية',
          amount: parseFloat(invoiceAmount),
          status: 'paid'
      };
      setTransactions([newTrx, ...transactions]);
      setActiveModal('none');
      setInvoiceAmount('');
      setInvoicePatient('');
  };

  const handleSendMessage = () => {
      // Simulation
      setActiveModal('none');
      setMessageText('');
  };

  const handleAddMedication = () => {
      if (!currentMed.name || !currentMed.dosage) return;
      setMedList([...medList, { ...currentMed }]);
      setCurrentMed({ name: '', dosage: '', notes: '' });
  };

  const handleRemoveMedication = (index: number) => {
      setMedList(medList.filter((_, i) => i !== index));
  };

  const handleCreatePrescription = () => {
      if (!rxPatientName || medList.length === 0) return;
      
      const newRx: Prescription = {
          id: `RX-${Date.now()}`,
          doctorName: 'د. محمد', // Assuming logged in doctor context
          patientName: rxPatientName,
          date: new Date().toLocaleDateString('en-CA'),
          diagnosis: rxDiagnosis,
          notes: rxNotes,
          medications: medList
      };

      onAddPrescription(newRx);
      setActiveModal('none');
      
      // Reset Form
      setRxPatientName('');
      setRxDiagnosis('');
      setRxNotes('');
      setMedList([]);
  };

  // Add History Entry Handler
  const handleAddHistoryEntry = () => {
      if (!selectedPatient || !newHistoryDiagnosis) return;

      const newEntry = {
          date: new Date().toLocaleDateString('en-CA'),
          diagnosis: newHistoryDiagnosis,
          treatment: newHistoryTreatment || 'متابعة'
      };

      // Update Local State
      const updatedPatients = patients.map(p => {
          if (p.id === selectedPatient.id) {
              return { 
                  ...p, 
                  medicalHistory: [newEntry, ...(p.medicalHistory || [])],
                  lastVisit: newEntry.date // Update last visit
              };
          }
          return p;
      });

      setPatients(updatedPatients);
      // Update selected patient view as well
      setSelectedPatient({
          ...selectedPatient,
          medicalHistory: [newEntry, ...(selectedPatient.medicalHistory || [])]
      });

      setNewHistoryDiagnosis('');
      setNewHistoryTreatment('');
  };

  // AI Assistant Handler
  const handleAiAssist = async () => {
      if (!newHistoryDiagnosis) return;
      setIsAiSuggesting(true);

      try {
          const hasApiKey = process.env.API_KEY && process.env.API_KEY.length > 10;
          if (hasApiKey) {
              const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
              const model = ai.models.getGenerativeModel({ model: 'gemini-3-flash-preview' });
              
              const prompt = `
                Act as a professional veterinarian. 
                Based on these observations/symptoms: "${newHistoryDiagnosis}".
                1. Refine the diagnosis to be more professional medical terminology (Arabic).
                2. Suggest a standard treatment plan including medication names and dosages (Arabic).
                
                Format the response strictly as JSON:
                {
                    "diagnosis": "Refined Diagnosis",
                    "treatment": "Treatment Plan"
                }
              `;
              
              // Correct usage of generateContent
              const response = await ai.models.generateContent({
                  model: 'gemini-3-flash-preview',
                  contents: prompt,
                  config: { responseMimeType: "application/json" }
              });
              
              if (response.text) {
                  const data = JSON.parse(response.text);
                  setNewHistoryDiagnosis(data.diagnosis);
                  setNewHistoryTreatment(data.treatment);
              }
          } else {
              // Mock fallback
              await new Promise(resolve => setTimeout(resolve, 1500));
              setNewHistoryDiagnosis(`${newHistoryDiagnosis} (تشخيص مبدئي)`);
              setNewHistoryTreatment(`- مضاد حيوي واسع المجال\n- مضاد للالتهاب\n- راحة تامة لمدة 3 أيام`);
          }
      } catch (error) {
          console.error("AI Error", error);
      } finally {
          setIsAiSuggesting(false);
      }
  };

  const filteredPatients = patients.filter(p => p.name.includes(patientSearch) || p.pet.includes(patientSearch));

  const StatCard = ({ title, value, icon: Icon, trend, color, subtext }: any) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-[4rem] opacity-10 transition-transform group-hover:scale-125 ${color}`}></div>
        <div className="flex justify-between items-start mb-6 relative z-10">
            <div className={`p-4 rounded-2xl ${color} bg-opacity-10 dark:bg-opacity-20 text-opacity-100 group-hover:rotate-12 transition-transform`}>
                <Icon size={28} className={color.replace('bg-', 'text-')} />
            </div>
            {trend && (
                <span className={`flex items-center gap-1 text-xs font-black px-3 py-1.5 rounded-full border ${trend.includes('+') ? 'text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800' : 'text-red-600 bg-red-50 border-red-100'}`}>
                    <TrendingUp size={14} /> {trend}
                </span>
            )}
        </div>
        <div className="relative z-10">
            <p className="text-gray-500 dark:text-gray-400 text-sm font-bold mb-1">{title}</p>
            <h3 className="text-4xl font-black text-gray-900 dark:text-white mb-2">{value}</h3>
            {subtext && <p className="text-xs text-gray-400 font-medium">{subtext}</p>}
        </div>
    </div>
  );

  const QuickActionBtn = ({ icon: Icon, label, color = "bg-blue-600", onClick }: any) => (
      <button 
        onClick={onClick}
        className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group w-full"
      >
          <div className={`p-3 rounded-xl text-white ${color} group-hover:scale-110 transition-transform shadow-lg shadow-gray-200 dark:shadow-none`}>
              <Icon size={20} />
          </div>
          <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{label}</span>
      </button>
  );

  return (
    <div className={`min-h-screen bg-[#f8fafc] dark:bg-slate-900 pb-12 font-sans transition-colors duration-300 ${focusMode ? 'dark:bg-black bg-white' : ''}`}>
      
      {/* Patient Details Side Drawer */}
      {selectedPatient && (
          <div className="fixed inset-0 z-[110] flex justify-end">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" 
                onClick={() => setSelectedPatient(null)}
              ></div>
              
              {/* Drawer */}
              <div className="relative w-full max-w-lg h-full bg-white dark:bg-slate-900 shadow-2xl animate-slide-in-left flex flex-col border-l border-gray-200 dark:border-slate-800">
                  {/* Drawer Header */}
                  <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-start bg-gray-50/50 dark:bg-slate-800/50">
                      <div>
                          <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-1">{selectedPatient.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-bold">
                              <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-lg">{selectedPatient.pet}</span>
                              <span>•</span>
                              <span>{selectedPatient.age}</span>
                          </div>
                      </div>
                      <button onClick={() => setSelectedPatient(null)} className="p-2 bg-white dark:bg-slate-700 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors shadow-sm">
                          <X size={20} />
                      </button>
                  </div>

                  {/* Drawer Content */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-8">
                      
                      {/* Quick Add Entry Form */}
                      <div className="bg-blue-50 dark:bg-slate-800 rounded-2xl p-5 border border-blue-100 dark:border-slate-700 relative overflow-hidden">
                          {isAiSuggesting && <div className="absolute inset-0 bg-white/50 dark:bg-black/50 z-10 flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={32} /></div>}
                          
                          <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center justify-between">
                              <span className="flex items-center gap-2"><FilePlus size={16} /> إضافة سجل زيارة جديد</span>
                              <button 
                                onClick={handleAiAssist} 
                                disabled={!newHistoryDiagnosis || isAiSuggesting}
                                className="text-[10px] bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1 hover:shadow-md transition-all disabled:opacity-50"
                              >
                                  <Sparkles size={12} /> مساعد الذكاء الاصطناعي
                              </button>
                          </h4>
                          <div className="space-y-3">
                              <input 
                                  placeholder="التشخيص / الأعراض (مثال: التهاب أذن)" 
                                  value={newHistoryDiagnosis}
                                  onChange={(e) => setNewHistoryDiagnosis(e.target.value)}
                                  className="w-full p-3 rounded-xl border border-blue-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-bold focus:outline-none focus:border-blue-500"
                              />
                              <textarea 
                                  placeholder="العلاج والملاحظات..." 
                                  value={newHistoryTreatment}
                                  onChange={(e) => setNewHistoryTreatment(e.target.value)}
                                  className="w-full p-3 rounded-xl border border-blue-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-bold focus:outline-none focus:border-blue-500 h-24"
                              />
                              <button 
                                  onClick={handleAddHistoryEntry}
                                  disabled={!newHistoryDiagnosis}
                                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                  <Save size={16} /> حفظ في السجل
                              </button>
                          </div>
                      </div>

                      {/* Medical History Timeline */}
                      <div>
                          <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                              <HistoryIcon className="text-emerald-500" /> السجل الطبي
                          </h4>
                          
                          <div className="relative border-r-2 border-gray-100 dark:border-slate-700 mr-3 space-y-6 pr-6">
                              {selectedPatient.medicalHistory && selectedPatient.medicalHistory.length > 0 ? (
                                  selectedPatient.medicalHistory.map((record: any, idx: number) => (
                                      <div key={idx} className="relative group">
                                          {/* Timeline Dot */}
                                          <div className="absolute -right-[31px] top-1 w-4 h-4 rounded-full bg-emerald-500 border-4 border-white dark:border-slate-900 ring-2 ring-emerald-100 dark:ring-emerald-900/30"></div>
                                          
                                          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm group-hover:shadow-md transition-shadow">
                                              <div className="flex justify-between items-start mb-2">
                                                  <span className="text-sm font-black text-gray-800 dark:text-white">{record.diagnosis}</span>
                                                  <span className="text-xs font-bold text-gray-400 bg-gray-50 dark:bg-slate-700 px-2 py-1 rounded-lg">{record.date}</span>
                                              </div>
                                              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium whitespace-pre-line">
                                                  {record.treatment}
                                              </p>
                                          </div>
                                      </div>
                                  ))
                              ) : (
                                  <div className="text-center py-8 text-gray-400 text-sm">
                                      لا يوجد سجل سابق لهذا المريض.
                                  </div>
                              )}
                          </div>
                      </div>

                  </div>
              </div>
          </div>
      )}

      {/* Modal Overlay - High Z-Index to cover everything (Existing Modals) */}
      {activeModal !== 'none' && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-[2rem] p-6 animate-fade-in-up border border-gray-100 dark:border-slate-700 relative max-h-[90vh] overflow-y-auto">
                  <button onClick={() => setActiveModal('none')} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><X size={20}/></button>
                  
                  {activeModal === 'newFile' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FilePlus className="text-indigo-500"/> ملف مريض جديد</h3>
                          <input placeholder="اسم العميل" value={newPatientName} onChange={e => setNewPatientName(e.target.value)} className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" />
                          <input placeholder="اسم الحيوان" value={newPetName} onChange={e => setNewPetName(e.target.value)} className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" />
                          <button onClick={handleCreateFile} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700">إنشاء الملف</button>
                      </div>
                  )}

                  {activeModal === 'invoice' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FileBarChart className="text-emerald-500"/> فاتورة سريعة</h3>
                          <input placeholder="اسم العميل" value={invoicePatient} onChange={e => setInvoicePatient(e.target.value)} className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" />
                          <input type="number" placeholder="المبلغ (ج.م)" value={invoiceAmount} onChange={e => setInvoiceAmount(e.target.value)} className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" />
                          <button onClick={handleCreateInvoice} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700">إصدار الفاتورة</button>
                      </div>
                  )}

                   {activeModal === 'message' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2"><MessageSquare className="text-orange-500"/> رسالة لمريض</h3>
                          <input placeholder="اسم العميل" className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" />
                          <textarea placeholder="نص الرسالة..." value={messageText} onChange={e => setMessageText(e.target.value)} className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 h-24 font-bold" />
                          <button onClick={handleSendMessage} className="w-full bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600">إرسال</button>
                      </div>
                  )}
                  
                  {activeModal === 'appointment' && (
                      <div className="text-center py-6">
                           <Calendar size={48} className="text-blue-500 mx-auto mb-4"/>
                           <p className="text-gray-500">تم تفعيل وضع إضافة المواعيد السريع.</p>
                           <p className="text-sm font-bold mt-2">يمكنك الآن اختيار الموعد مباشرة من الجدول.</p>
                           <button onClick={() => { setActiveModal('none'); setActiveTab('schedule'); }} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-xl font-bold">الذهاب للجدول</button>
                      </div>
                  )}

                  {/* Prescription Modal */}
                  {activeModal === 'prescription' && (
                      <div className="space-y-4">
                          <h3 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2"><Pill className="text-teal-500"/> روشيتة إلكترونية</h3>
                          
                          <input 
                            placeholder="اسم المريض (الحيوان)" 
                            value={rxPatientName} 
                            onChange={e => setRxPatientName(e.target.value)} 
                            className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" 
                          />
                          <input 
                            placeholder="التشخيص (اختياري)" 
                            value={rxDiagnosis} 
                            onChange={e => setRxDiagnosis(e.target.value)} 
                            className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 font-bold" 
                          />

                          {/* Add Meds Section */}
                          <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-dashed border-gray-300 dark:border-slate-600">
                              <h4 className="text-sm font-bold text-gray-500 mb-2">إضافة أدوية</h4>
                              <div className="space-y-2">
                                  <input 
                                    placeholder="اسم الدواء" 
                                    value={currentMed.name} 
                                    onChange={e => setCurrentMed({...currentMed, name: e.target.value})} 
                                    className="w-full p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                                  />
                                  <input 
                                    placeholder="الجرعة (مثال: 5 سم كل 12 ساعة)" 
                                    value={currentMed.dosage} 
                                    onChange={e => setCurrentMed({...currentMed, dosage: e.target.value})} 
                                    className="w-full p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                                  />
                                  <input 
                                    placeholder="ملاحظات (قبل الأكل...)" 
                                    value={currentMed.notes} 
                                    onChange={e => setCurrentMed({...currentMed, notes: e.target.value})} 
                                    className="w-full p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
                                  />
                                  <button onClick={handleAddMedication} className="w-full bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 py-2 rounded-lg font-bold text-sm hover:bg-teal-200 transition-colors">+ إضافة للقائمة</button>
                              </div>
                          </div>

                          {/* Medicines List */}
                          {medList.length > 0 && (
                              <div className="space-y-2 max-h-40 overflow-y-auto">
                                  {medList.map((med, idx) => (
                                      <div key={idx} className="flex justify-between items-center bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-100 dark:border-slate-700">
                                          <div>
                                              <p className="font-bold text-gray-800 dark:text-white text-sm">{med.name}</p>
                                              <p className="text-xs text-gray-500">{med.dosage}</p>
                                          </div>
                                          <button onClick={() => handleRemoveMedication(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
                                      </div>
                                  ))}
                              </div>
                          )}

                          <textarea 
                            placeholder="ملاحظات عامة..." 
                            value={rxNotes} 
                            onChange={e => setRxNotes(e.target.value)} 
                            className="w-full bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-600 h-20 font-bold" 
                          />
                          
                          <button 
                            onClick={handleCreatePrescription} 
                            className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 flex items-center justify-center gap-2"
                            disabled={medList.length === 0 || !rxPatientName}
                          >
                              <Pill size={18} /> إرسال الروشيتة
                          </button>
                      </div>
                  )}
              </div>
          </div>
      )}

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Left Sidebar Menu */}
            {!focusMode && (
                <div className="w-full lg:w-72 flex-shrink-0 space-y-6 pt-8">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-xl shadow-gray-100 dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-blue-500 to-indigo-600"></div>
                        <div className="w-24 h-24 mx-auto bg-white p-1.5 rounded-full relative z-10 -mt-12 mb-4 shadow-lg">
                            <div className="w-full h-full bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                <Stethoscope size={36} />
                            </div>
                            <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-4 border-white rounded-full"></span>
                        </div>
                        <h2 className="font-black text-xl text-gray-900 dark:text-white mb-1">د. محمد</h2>
                        <p className="text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 py-1 px-3 rounded-full inline-block mb-4">جراحة عامة</p>
                        
                        <div className="grid grid-cols-2 gap-4 border-t border-gray-100 dark:border-slate-700 pt-4 mt-2">
                            <div>
                                <p className="text-xs text-gray-400 font-bold">التقييم</p>
                                <div className="flex items-center justify-center gap-1 text-yellow-500 font-black">
                                    4.9 <Star size={12} fill="currentColor" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold">المرضى</p>
                                <p className="font-black text-gray-900 dark:text-white">1.2k</p>
                            </div>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        {[
                            { id: 'overview', label: 'لوحة القيادة', icon: Activity },
                            { id: 'schedule', label: 'الجدول الزمني', icon: CalendarDays },
                            { id: 'patients', label: 'سجل المرضى', icon: Users },
                            { id: 'financial', label: 'المحفظة', icon: Wallet },
                            { id: 'settings', label: 'الإعدادات', icon: Settings },
                            { id: 'support', label: 'الدعم الفني', icon: HelpCircle },
                        ].map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id as any)}
                                className={`w-full flex items-center gap-4 px-6 py-4 rounded-[20px] text-sm font-bold transition-all relative overflow-hidden group ${
                                    activeTab === item.id 
                                    ? 'bg-gray-900 dark:bg-white text-white dark:text-slate-900 shadow-lg shadow-gray-200 dark:shadow-none' 
                                    : 'bg-transparent text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                <item.icon size={20} className={`transition-transform group-hover:scale-110 ${activeTab === item.id ? 'text-emerald-400 dark:text-blue-600' : ''}`} />
                                {item.label}
                                {activeTab === item.id && <ChevronLeft size={16} className="absolute left-4 animate-pulse" />}
                            </button>
                        ))}
                    </nav>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 pt-8">
                {/* Header ... (Keep existing header) */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4 py-4 border-b border-transparent transition-colors">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                            {activeTab === 'overview' && 'نظرة عامة'}
                            {activeTab === 'schedule' && 'الجدول الزمني'}
                            {activeTab === 'patients' && 'سجل المرضى'}
                            {activeTab === 'financial' && 'المحفظة والأرباح'}
                            {activeTab === 'settings' && 'إعدادات العيادة'}
                            {activeTab === 'support' && 'الدعم الفني'}
                            {focusMode && <span className="text-xs bg-purple-100 text-purple-700 border border-purple-200 px-3 py-1 rounded-full animate-pulse flex items-center gap-1"><Eye size={12}/> وضع التركيز</span>}
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">مرحباً دكتور، إليك ملخص نشاط عيادتك اليوم.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
                            <button onClick={() => setFocusMode(false)} className={`p-2.5 rounded-xl transition-all ${!focusMode ? 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white' : 'text-gray-400'}`}><Activity size={18}/></button>
                            <button onClick={() => setFocusMode(true)} className={`p-2.5 rounded-xl transition-all ${focusMode ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' : 'text-gray-400'}`} title="وضع التركيز"><EyeOff size={18}/></button>
                        </div>
                        <button className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm relative text-gray-500 hover:text-emerald-600 transition-colors">
                            <Bell size={20} />
                            <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                        </button>
                    </div>
                </div>

                {/* ... Tab Contents (Overview, etc.) ... */}
                {/* --- OVERVIEW TAB --- */}
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-fade-in relative z-10">
                        {/* Stats Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard 
                                title="إيرادات اليوم" 
                                value={`${transactions.filter(t => t.date === new Date().toLocaleDateString('en-CA')).reduce((acc, curr) => acc + curr.amount, 0) + 2450} ج.م`} 
                                icon={DollarSign} 
                                trend="+12%" 
                                color="bg-emerald-500" 
                                subtext="5 كشوفات + 1 زيارة منزلية"
                            />
                            <StatCard 
                                title="مواعيد قادمة" 
                                value={appointments.length + requests.length} 
                                icon={Calendar} 
                                color="bg-blue-500" 
                                subtext="منهم 2 حالة طوارئ"
                            />
                            <StatCard 
                                title="إجمالي المرضى" 
                                value={patients.length} 
                                icon={Users} 
                                trend="+5%" 
                                color="bg-purple-500" 
                                subtext="تزايد مستمر هذا الشهر"
                            />
                        </div>

                        {/* Quick Actions Toolbar */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            <QuickActionBtn icon={FilePlus} label="ملف جديد" color="bg-indigo-500" onClick={() => setActiveModal('newFile')} />
                            <QuickActionBtn icon={Pill} label="روشتة جديدة" color="bg-teal-500" onClick={() => setActiveModal('prescription')} />
                            <QuickActionBtn icon={FileBarChart} label="إنشاء فاتورة" color="bg-emerald-500" onClick={() => setActiveModal('invoice')} />
                            <QuickActionBtn icon={MessageSquare} label="مراسلة مريض" color="bg-orange-500" onClick={() => setActiveModal('message')} />
                            <QuickActionBtn icon={CalendarDays} label="إضافة حجز" color="bg-blue-500" onClick={() => setActiveModal('appointment')} />
                        </div>

                        <div className="grid lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse ring-4 ring-orange-100 dark:ring-orange-900/30"></div>
                                        طلبات الحجز الجديدة
                                    </h3>
                                    <span className="text-xs font-bold bg-orange-100 text-orange-700 px-3 py-1 rounded-full">{requests.length} طلب</span>
                                </div>

                                <div className="grid gap-4">
                                    {requests.length > 0 ? requests.map(req => (
                                        <div key={req.id} className="bg-white dark:bg-slate-800 p-5 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-all flex flex-col sm:flex-row gap-5 items-center">
                                            
                                            <div className="flex flex-col items-center gap-2 min-w-[80px]">
                                                <div className="font-black text-lg text-gray-900 dark:text-white bg-gray-50 dark:bg-slate-700 px-3 py-1 rounded-xl w-full text-center">
                                                    {req.time.split(' ')[0]} <span className="text-xs font-medium text-gray-400">{req.time.split(' ')[1]}</span>
                                                </div>
                                                {req.type === 'emergency' ? (
                                                    <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-1 rounded-lg flex items-center gap-1 w-full justify-center">
                                                        <AlertCircle size={10} /> طوارئ
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-1 rounded-lg w-full justify-center text-center">
                                                        كشف عادي
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex-1 text-center sm:text-right w-full">
                                                <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                                                    <h4 className="font-bold text-gray-900 dark:text-white text-lg">{req.clientName}</h4>
                                                    <span className="text-xs bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded text-gray-500 font-bold">{req.petName}</span>
                                                </div>
                                                <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-gray-500 dark:text-gray-400 font-medium">
                                                    <span className="flex items-center gap-1"><MapPin size={12}/> {req.location}</span>
                                                    <span className="flex items-center gap-1"><Briefcase size={12}/> {req.price} ج.م</span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 w-full sm:w-auto">
                                                <button 
                                                    onClick={() => onAction(req.id, 'accept')}
                                                    className="flex-1 sm:flex-none bg-gray-900 dark:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors shadow-lg flex items-center justify-center gap-2"
                                                >
                                                    <Check size={18} /> قبول
                                                </button>
                                                <button 
                                                    onClick={() => onAction(req.id, 'reject')}
                                                    className="flex-1 sm:flex-none bg-white border border-gray-200 text-gray-500 px-4 py-3 rounded-xl font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-[2rem] border-dashed border-2 border-gray-200 dark:border-slate-700">
                                            <div className="bg-gray-50 dark:bg-slate-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                                                <CheckCircle size={32} />
                                            </div>
                                            <p className="text-gray-500 font-bold">لا توجد طلبات معلقة</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Today's Timeline */}
                            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-xl shadow-gray-100 dark:shadow-none border border-gray-100 dark:border-slate-700 h-fit">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="font-black text-gray-900 dark:text-white text-lg">جدول اليوم</h3>
                                    <button onClick={() => setActiveTab('schedule')} className="text-emerald-600 text-xs font-bold hover:underline">عرض الكل</button>
                                </div>
                                
                                <div className="relative pl-8 space-y-8 before:absolute before:top-4 before:bottom-4 before:left-[27px] before:w-0.5 before:bg-gradient-to-b before:from-gray-200 before:to-transparent dark:before:from-slate-700">
                                    {appointments.map((apt, idx) => (
                                        <div key={apt.id} className="relative group">
                                            <div className={`absolute -left-[39px] top-0 w-6 h-6 rounded-full border-4 border-white dark:border-slate-800 z-10 ${apt.status === 'completed' ? 'bg-gray-300' : idx === 0 ? 'bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-900/30' : 'bg-blue-500'}`}></div>
                                            
                                            <div className={`transition-all ${apt.status === 'completed' ? 'opacity-60 grayscale' : ''}`}>
                                                <span className="text-xs font-bold text-gray-400 block mb-1">{apt.time}</span>
                                                <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 group-hover:border-emerald-200 dark:group-hover:border-slate-600 transition-colors">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">{apt.clientName}</h4>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{apt.petName}</p>
                                                        </div>
                                                        <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${apt.type === 'checkup' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                                                            {apt.type === 'checkup' ? 'كشف' : 'زيارة'}
                                                        </span>
                                                    </div>
                                                    
                                                    {apt.status !== 'completed' && (
                                                        <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-slate-600/50">
                                                            <button className="flex-1 bg-emerald-600 text-white py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors">ابدأ</button>
                                                            <button className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-600 rounded-lg text-gray-500 hover:text-blue-600 transition-colors shadow-sm"><Phone size={14}/></button>
                                                            <button className="w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-600 rounded-lg text-gray-500 hover:text-purple-600 transition-colors shadow-sm"><FileText size={14}/></button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'schedule' && (
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700 animate-fade-in relative z-10">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <CalendarDays className="text-blue-500" /> الجدول الأسبوعي
                            </h2>
                            <div className="flex gap-2">
                                <button className="px-4 py-2 bg-gray-100 dark:bg-slate-700 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300">اليوم</button>
                                <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold">الأسبوع</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-7 gap-2 text-center mb-4">
                            {['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(d => (
                                <div key={d} className="text-xs font-bold text-gray-400">{d}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-2 min-h-[400px]">
                            {/* Simplified Calendar Grid */}
                            {Array.from({length: 31}).map((_, i) => (
                                <div key={i} className="border border-gray-100 dark:border-slate-700 rounded-xl p-2 relative hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <span className="text-xs font-bold text-gray-500">{i + 1}</span>
                                    {i === 24 && <div className="mt-1 bg-emerald-100 text-emerald-700 text-[10px] rounded px-1 font-bold">3 مواعيد</div>}
                                    {i === 25 && <div className="mt-1 bg-blue-100 text-blue-700 text-[10px] rounded px-1 font-bold">2 عمليات</div>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {activeTab === 'patients' && (
                    <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700 animate-fade-in relative z-10">
                        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Users className="text-purple-500" /> قاعدة بيانات المرضى
                            </h2>
                            <div className="relative w-full md:w-auto">
                                <input 
                                    type="text" 
                                    placeholder="بحث باسم العميل أو الحيوان..." 
                                    value={patientSearch}
                                    onChange={(e) => setPatientSearch(e.target.value)}
                                    className="w-full md:w-80 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:border-purple-500 font-bold text-sm"
                                />
                                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-right">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-slate-700 text-gray-500 dark:text-gray-400 text-sm">
                                        <th className="pb-4 font-bold">اسم العميل</th>
                                        <th className="pb-4 font-bold">الحيوان</th>
                                        <th className="pb-4 font-bold">العمر</th>
                                        <th className="pb-4 font-bold">آخر زيارة</th>
                                        <th className="pb-4 font-bold">الحالة</th>
                                        <th className="pb-4 font-bold">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-700 dark:text-gray-300 font-medium">
                                    {filteredPatients.map(patient => (
                                        <tr key={patient.id} className="border-b border-gray-50 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                                            <td className="py-4 font-bold">{patient.name}</td>
                                            <td className="py-4">{patient.pet}</td>
                                            <td className="py-4">{patient.age}</td>
                                            <td className="py-4">{patient.lastVisit}</td>
                                            <td className="py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    patient.status === 'active' ? 'bg-green-100 text-green-700' :
                                                    patient.status === 'critical' ? 'bg-red-100 text-red-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                    {patient.condition}
                                                </span>
                                            </td>
                                            <td className="py-4 flex gap-2">
                                                <button 
                                                    onClick={() => setSelectedPatient(patient)}
                                                    className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                                                    title="عرض الملف والسجل"
                                                >
                                                    <FileText size={16}/>
                                                </button>
                                                <button className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100"><MessageSquare size={16}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Other tabs remain the same as previous step implementation ... */}
                {activeTab === 'financial' && (
                    <div className="space-y-6 animate-fade-in relative z-10">
                        {/* Financial Cards */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-emerald-600 text-white rounded-[2.5rem] p-8 relative overflow-hidden shadow-lg">
                                <div className="absolute top-0 left-0 w-full h-full bg-white opacity-10" style={{backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
                                <h3 className="text-emerald-100 font-bold mb-2">صافي الربح (أكتوبر)</h3>
                                <p className="text-5xl font-black mb-6">{(42500 + transactions.reduce((acc, curr) => acc + curr.amount, 0) - 1750).toLocaleString()} <span className="text-2xl">ج.م</span></p>
                                <div className="flex items-center gap-2 text-sm font-bold bg-white/20 w-fit px-3 py-1 rounded-lg">
                                    <TrendingUp size={16}/> +15% عن الشهر الماضي
                                </div>
                            </div>
                            
                            <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700">
                                <h3 className="font-bold text-gray-900 dark:text-white mb-6">توزيع الإيرادات</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-full bg-gray-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                                            <div className="bg-blue-500 h-full rounded-full" style={{width: '60%'}}></div>
                                        </div>
                                        <span className="text-xs font-bold text-gray-500 whitespace-nowrap">كشوفات (60%)</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-full bg-gray-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                                            <div className="bg-purple-500 h-full rounded-full" style={{width: '25%'}}></div>
                                        </div>
                                        <span className="text-xs font-bold text-gray-500 whitespace-nowrap">عمليات (25%)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Transaction Table */}
                        <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-gray-900 dark:text-white text-lg">سجل المعاملات</h3>
                                <button className="flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors">
                                    <Download size={16} /> تصدير Excel
                                </button>
                            </div>
                            <table className="w-full text-right">
                                <thead>
                                    <tr className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                                        <th className="pb-4">رقم العملية</th>
                                        <th className="pb-4">التاريخ</th>
                                        <th className="pb-4">المريض</th>
                                        <th className="pb-4">النوع</th>
                                        <th className="pb-4">المبلغ</th>
                                        <th className="pb-4">الحالة</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-700 dark:text-gray-300 font-bold text-sm">
                                    {transactions.map(trx => (
                                        <tr key={trx.id} className="border-b border-gray-50 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/50">
                                            <td className="py-4 text-gray-400">{trx.id}</td>
                                            <td className="py-4">{trx.date}</td>
                                            <td className="py-4">{trx.patient}</td>
                                            <td className="py-4">{trx.type}</td>
                                            <td className="py-4 text-emerald-600">{trx.amount} ج.م</td>
                                            <td className="py-4">
                                                <span className={`px-2 py-1 rounded text-[10px] ${trx.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {trx.status === 'paid' ? 'مدفوع' : 'معلق'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in relative z-10">
                        <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                <Settings className="text-gray-400" /> إعدادات العيادة
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-2">اسم العيادة</label>
                                    <input 
                                        type="text" 
                                        value={clinicName} 
                                        onChange={(e) => setClinicName(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-500 mb-2">سعر الكشف الافتراضي (ج.م)</label>
                                    <input 
                                        type="number" 
                                        value={examPrice} 
                                        onChange={(e) => setExamPrice(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors" 
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-900 rounded-xl">
                                    <span className="font-bold text-gray-900 dark:text-white">تلقي إشعارات الحجز</span>
                                    <button 
                                        onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                                        className={`w-12 h-6 rounded-full relative transition-colors ${notificationsEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}
                                    >
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notificationsEnabled ? 'left-1' : 'right-1'}`}></div>
                                    </button>
                                </div>
                                <button className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg">
                                    حفظ التغييرات
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'support' && (
                    <div className="max-w-2xl mx-auto animate-fade-in relative z-10">
                        <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 shadow-sm border border-gray-100 dark:border-slate-700 text-center">
                            <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-600">
                                <HelpCircle size={32} />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">كيف يمكننا مساعدتك يا دكتور؟</h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-8">فريق الدعم الفني متاح 24/7 لحل أي مشكلة تواجهك في النظام.</p>

                            {supportSent ? (
                                <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 p-4 rounded-xl font-bold animate-bounce-slow">
                                    تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.
                                </div>
                            ) : (
                                <form onSubmit={handleSupportSubmit} className="space-y-4 text-right">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-500 mb-2">نوع المشكلة</label>
                                        <select className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-orange-500">
                                            <option>مشكلة تقنية في الموقع</option>
                                            <option>استفسار عن المدفوعات</option>
                                            <option>تعديل بيانات الحساب</option>
                                            <option>أخرى</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-500 mb-2">تفاصيل الرسالة</label>
                                        <textarea 
                                            value={supportMessage}
                                            onChange={(e) => setSupportMessage(e.target.value)}
                                            className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-4 h-32 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-orange-500"
                                            placeholder="اكتب تفاصيل مشكلتك هنا..."
                                            required
                                        ></textarea>
                                    </div>
                                    <button type="submit" className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-lg">
                                        إرسال الطلب
                                    </button>
                                </form>
                            )}
                            <div className="mt-8 pt-8 border-t border-gray-100 dark:border-slate-700 flex justify-center gap-6 text-gray-500">
                                <a href="#" className="flex items-center gap-2 hover:text-orange-500 font-bold"><Phone size={18}/> 19011</a>
                                <a href="#" className="flex items-center gap-2 hover:text-orange-500 font-bold"><Mail size={18}/> support@elbetar.com</a>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
