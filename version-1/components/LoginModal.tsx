
import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, LogIn, Heart, Stethoscope, User, FileBadge, ArrowRight, Check, Loader2 } from 'lucide-react';
import { UserRole } from '../types';

interface LoginModalProps {
  onClose: () => void;
  onLogin: (role: UserRole) => void;
  initialRole?: UserRole | null;
}

const LoginModal: React.FC<LoginModalProps> = ({ onClose, onLogin, initialRole }) => {
  // Initialize state directly from props to prevent flickering or useEffect delays
  const [step, setStep] = useState<'role' | 'form'>(initialRole ? 'form' : 'role');
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole || UserRole.CLIENT);
  
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  // Doctor Fields
  const [licenseNumber, setLicenseNumber] = useState('');
  const [specialty, setSpecialty] = useState('');

  // Update state if initialRole changes while modal is open (unlikely but safe)
  useEffect(() => {
      if (initialRole) {
          setSelectedRole(initialRole);
          setStep('form');
      }
  }, [initialRole]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      onLogin(selectedRole);
    }, 1500);
  };

  const isDoctor = selectedRole === UserRole.DOCTOR;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
       <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col border border-white/20 dark:border-slate-700/50">
          <button 
             onClick={onClose}
             className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-500 dark:text-slate-300 transition-colors z-20"
           >
             <X size={20} />
           </button>

          <div className="p-8 md:p-10 text-center relative">
             {/* Decor Background - Changes based on role */}
             <div className={`absolute -top-20 -left-20 w-40 h-40 rounded-full blur-3xl ${isDoctor ? 'bg-blue-500/10' : 'bg-emerald-500/10'}`}></div>
             <div className={`absolute -bottom-20 -right-20 w-40 h-40 rounded-full blur-3xl ${isDoctor ? 'bg-indigo-500/10' : 'bg-teal-500/10'}`}></div>

             {/* STEP 1: ROLE SELECTION (Only if no initialRole passed) */}
             {step === 'role' && !initialRole ? (
                <div className="animate-fade-in-up">
                    <div className="w-20 h-20 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-emerald-500/20 transform -rotate-6 hover:rotate-0 transition-transform duration-500">
                        <Heart className="text-white fill-white/20" size={40} />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">أهلاً بك في البيطار</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mb-10">اختر نوع الحساب للمتابعة</p>

                    <div className="space-y-4">
                        <button 
                            onClick={() => { setSelectedRole(UserRole.CLIENT); setStep('form'); }}
                            className="group w-full bg-white dark:bg-slate-700/50 border-2 border-slate-100 dark:border-slate-600 hover:border-emerald-500 dark:hover:border-emerald-500 p-4 rounded-2xl flex items-center gap-5 transition-all hover:shadow-lg hover:shadow-emerald-500/10"
                        >
                            <div className="bg-emerald-100 dark:bg-emerald-900/30 p-3.5 rounded-2xl text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                                <User size={28} />
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">مربي حيوانات</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">لحجز العيادات وشراء المستلزمات</p>
                            </div>
                            <ArrowRight className="text-slate-300 group-hover:text-emerald-500 transform group-hover:-translate-x-1 transition-all" />
                        </button>

                        <button 
                            onClick={() => { setSelectedRole(UserRole.DOCTOR); setStep('form'); }}
                            className="group w-full bg-white dark:bg-slate-700/50 border-2 border-slate-100 dark:border-slate-600 hover:border-blue-500 dark:hover:border-blue-500 p-4 rounded-2xl flex items-center gap-5 transition-all hover:shadow-lg hover:shadow-blue-500/10 relative overflow-hidden"
                        >
                            <div className="bg-blue-100 dark:bg-blue-900/30 p-3.5 rounded-2xl text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                                <Stethoscope size={28} />
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">طبيب بيطري</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">لإدارة العيادة واستقبال الحجوزات</p>
                            </div>
                            <ArrowRight className="text-slate-300 group-hover:text-blue-500 transform group-hover:-translate-x-1 transition-all" />
                        </button>
                    </div>
                </div>
             ) : (
                /* STEP 2: LOGIN FORM */
                <div className="animate-fade-in-up text-right relative z-10">
                    {/* Back Button - Only show if user wasn't forced into this role */}
                    {!initialRole && (
                        <button onClick={() => setStep('role')} className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold mb-8 flex items-center gap-2 transition-colors">
                            <ArrowRight size={16} /> تغيير نوع الحساب
                        </button>
                    )}
                    
                    <div className="flex items-center gap-4 mb-8">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${isDoctor ? 'bg-blue-600 shadow-blue-500/30' : 'bg-emerald-500 shadow-emerald-500/30'}`}>
                            {isDoctor ? <Stethoscope className="text-white" size={28} /> : <User className="text-white" size={28} />}
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                                {isRegister ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
                            </h2>
                            <div className={`text-xs font-bold mt-1 px-2 py-0.5 rounded-md inline-block ${isDoctor ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {isDoctor ? 'بوابة الأطباء المعتمدين' : 'بوابة المربين (أصحاب الحيوانات)'}
                            </div>
                        </div>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 mr-1">البريد الإلكتروني</label>
                            <div className="relative">
                                <div className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400">
                                    <Mail size={20} />
                                </div>
                                <input 
                                    type="email" 
                                    className={`w-full bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-100 dark:border-slate-700 rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:ring-4 transition-all font-bold text-slate-800 dark:text-white placeholder-slate-400 ${isDoctor ? 'focus:border-blue-500 focus:ring-blue-500/20' : 'focus:border-emerald-500 focus:ring-emerald-500/20'}`}
                                    required
                                    placeholder="example@mail.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 mr-1">كلمة المرور</label>
                            <div className="relative">
                                <div className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400">
                                    <Lock size={20} />
                                </div>
                                <input 
                                    type="password" 
                                    className={`w-full bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-100 dark:border-slate-700 rounded-xl py-3.5 pr-12 pl-4 focus:outline-none focus:ring-4 transition-all font-bold text-slate-800 dark:text-white placeholder-slate-400 ${isDoctor ? 'focus:border-blue-500 focus:ring-blue-500/20' : 'focus:border-emerald-500 focus:ring-emerald-500/20'}`}
                                    required
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {/* Doctor Specific Fields (Only on Register AND if Doctor role selected) */}
                        {isDoctor && isRegister && (
                            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-700 animate-fade-in-up">
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
                                    <div className="font-bold flex items-center gap-1 mb-1"><FileBadge size={14}/> التحقق المهني</div>
                                    يرجى إدخال رقم الترخيص الصحيح. سيتم مراجعته يدوياً قبل تفعيل الحساب.
                                </div>
                                <input 
                                    type="text" 
                                    placeholder="رقم ترخيص مزاولة المهنة" 
                                    value={licenseNumber}
                                    onChange={(e) => setLicenseNumber(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-100 dark:border-slate-700 rounded-xl py-3.5 px-4 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all font-bold text-slate-800 dark:text-white"
                                    required
                                />
                                <select
                                    value={specialty}
                                    onChange={(e) => setSpecialty(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-100 dark:border-slate-700 rounded-xl py-3.5 px-4 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all font-bold text-slate-800 dark:text-white cursor-pointer"
                                    required
                                >
                                    <option value="">اختر التخصص الدقيق</option>
                                    <option value="surgery">جراحة عامة</option>
                                    <option value="internal">باطنة</option>
                                    <option value="pets">حيوانات أليفة</option>
                                </select>
                            </div>
                        )}

                        <button 
                            type="submit"
                            disabled={loading}
                            className={`w-full text-white py-4 rounded-xl font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-2 hover:-translate-y-1 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none ${isDoctor ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'}`}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <>
                                    {isRegister ? 'إنشاء حساب' : 'دخول آمن'}
                                    {!loading && (isRegister ? <Check size={20} /> : <LogIn size={20} />)}
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 text-center">
                        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                           {isRegister ? 'لديك حساب بالفعل؟' : 'ليس لديك حساب؟'}{' '}
                           <button onClick={() => setIsRegister(!isRegister)} className={`hover:underline ${isDoctor ? 'text-blue-600' : 'text-emerald-600'}`}>
                               {isRegister ? 'سجل دخول' : 'انشئ حساب جديد'}
                           </button>
                        </p>
                    </div>
                </div>
             )}
          </div>
       </div>
    </div>
  );
};

export default LoginModal;
