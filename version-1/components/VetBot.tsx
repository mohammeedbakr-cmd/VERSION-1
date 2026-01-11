
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { GoogleGenAI, Chat } from "@google/genai";
import { MOCK_DOCTORS, MOCK_PRODUCTS } from '../constants';
import { UserRole } from '../types';

interface VetBotProps {
    userRole: UserRole | null;
}

interface Message {
  id: number;
  text: string;
  sender: 'bot' | 'user';
  time: string;
  isError?: boolean;
}

const VetBot: React.FC<VetBotProps> = ({ userRole }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 1, 
      text: userRole === UserRole.DOCTOR 
        ? 'أهلاً دكتور 👋. أنا جاهز لمساعدتك في التشخيص، اقتراح الأدوية، أو البحث في المراجع الطبية.' 
        : 'أهلاً بك في البيطار 👋! أنا مساعدك الطبي الذكي. اقدر اساعدك في تشخيص الأعراض، ترشيح دكتور، أو اقتراح منتجات من المتجر.', 
      sender: 'bot', 
      time: 'الآن' 
    }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggestions based on role
  const suggestions = userRole === UserRole.DOCTOR 
    ? ["جرعة المضاد الحيوي للقطط", "أعراض البارفو المبكرة", "بروتوكول علاج الجرب", "التفاعل الدوائي"]
    : ["قطتي لا تأكل 😿", "أحسن دكتور عظام؟ 🦴", "أكل للقطط المعقمة", "سعر الكشف كام؟ 💰"];

  // Initialize Gemini Chat Session with Role-Based Context
  useEffect(() => {
    const initChat = async () => {
      try {
        if (!process.env.API_KEY) return;

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        let systemInstruction = '';

        if (userRole === UserRole.DOCTOR) {
            systemInstruction = `
                أنت مساعد طبي بيطري متقدم جداً (Veterinary CDSS).
                المستخدم هو: طبيب بيطري محترف.
                
                المهام:
                1. ساعد في التشخيص التفريقي (Differential Diagnosis).
                2. اقترح الجرعات الدوائية بدقة (Dosages).
                3. تحدث بمصطلحات طبية علمية (Medical Terminology).
                4. كن موجزاً ودقيقاً ومباشراً.
            `;
        } else {
            // Injecting App Context (Doctors & Products)
            const doctorsContext = MOCK_DOCTORS.map(d => 
                `- د. ${d.name} (${d.specialty}) في ${d.location}، سعره ${d.price}ج. متاح: ${d.available ? 'نعم' : 'لا'}`
            ).join('\n');

            const productsContext = MOCK_PRODUCTS.map(p =>
                `- ${p.name} (${p.category}) بسعر ${p.price}ج`
            ).join('\n');

            systemInstruction = `
                أنت "مساعد البيطار"، مساعد ذكي لمربي الحيوانات الأليفة في تطبيق "البيطار".
                المستخدم هو: مربي حيوان (Pet Owner).
                
                بيانات التطبيق الحالية (استخدمها في الترشيحات):
                
                الأطباء المتاحين:
                ${doctorsContext}

                المنتجات المتاحة في المتجر:
                ${productsContext}
                
                المهام:
                1. تشخيص أولي مبسط جداً وطمأنة العميل.
                2. ترشيح الأطباء من القائمة أعلاه بناءً على التخصص والموقع.
                3. اقتراح منتجات من المتجر إذا كان السؤال عن طعام أو دواء.
                4. التحذير من الطوارئ وتوجيههم لزر الطوارئ الأحمر.
                5. اللهجة: مصرية ودودة ومطمئنة. استخدم الإيموجي.
            `;
        }

        const chat = ai.chats.create({
          model: 'gemini-3-flash-preview',
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
          },
        });
        
        setChatSession(chat);
      } catch (error) {
        console.error("Failed to initialize VetBot AI:", error);
      }
    };

    if (isOpen) { 
        initChat();
    }
  }, [isOpen, userRole]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isTyping]);

  const handleSend = async (textOverride?: string) => {
    const userText = textOverride || input;
    if (!userText.trim()) return;

    const userMsg: Message = {
      id: Date.now(),
      text: userText,
      sender: 'user',
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      let responseText = "عذراً، حدث خطأ في الاتصال. يرجى المحاولة لاحقاً.";

      if (chatSession) {
        const result = await chatSession.sendMessage({ message: userText });
        responseText = result.text || responseText;
      } else {
        if (userText.includes('دكتور')) {
             responseText = "عندنا دكاترة ممتازين زي د. محمد يحيى للجراحة ود. سارة للباطنة. تقدر تحجز معاهم من صفحة 'الأطباء'.";
        } else if (userText.includes('أكل') || userText.includes('طعام')) {
             responseText = "عندنا دراي فود رويال كانين وميرا في المتجر، شوف قسم 'طعام' في صفحة المتجر.";
        } else {
             responseText = "أنا لسه بتعلم. يرجى إضافة API Key لتفعيل الذكاء الكامل.";
        }
      }

      const botMsg: Message = {
        id: Date.now() + 1,
        text: responseText,
        sender: 'bot',
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      const errorMsg: Message = {
        id: Date.now() + 1,
        text: "واجهت مشكلة تقنية بسيطة.",
        sender: 'bot',
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Fixed z-index to 45 (above Navbar but below Drawers/Modals)
  return (
    <div className="fixed bottom-6 right-6 z-45 flex flex-col items-end pointer-events-none font-sans">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="pointer-events-auto bg-white w-[380px] h-[600px] rounded-[2.5rem] shadow-2xl border border-gray-100 mb-4 flex flex-col overflow-hidden animate-fade-in-up origin-bottom-right relative">
          
          {/* Header */}
          <div className={`p-5 flex justify-between items-center text-white relative overflow-hidden ${userRole === UserRole.DOCTOR ? 'bg-gradient-to-br from-blue-900 to-slate-900' : 'bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900'}`}>
            <div className="flex items-center gap-4 relative z-10">
              <div className="bg-white/10 p-1 rounded-full border border-white/20 backdrop-blur-md">
                <div className={`p-2 rounded-full relative ${userRole === UserRole.DOCTOR ? 'bg-blue-500' : 'bg-emerald-500'}`}>
                    <Bot size={24} className="text-white" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-gray-900 rounded-full animate-pulse shadow-[0_0_10px_rgba(74,222,128,0.8)]"></span>
                </div>
              </div>
              <div>
                <h3 className="font-black text-lg tracking-wide">{userRole === UserRole.DOCTOR ? 'المساعد الطبي' : 'مساعد البيطار'}</h3>
                <div className="flex items-center gap-1.5 opacity-80">
                  <Sparkles size={12} className="text-emerald-400 animate-pulse" /> 
                  <p className="text-xs font-bold">ذكاء اصطناعي {userRole === UserRole.DOCTOR ? 'احترافي' : ''}</p>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors backdrop-blur-sm z-10">
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-[#f8fafc] scrollbar-hide">
            <div className="text-center text-xs text-gray-400 my-4 font-bold opacity-60">
                اليوم {new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
            </div>

            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end group`}
              >
                {msg.sender === 'bot' && (
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm mb-1 ${msg.isError ? 'bg-red-100 text-red-500' : (userRole === UserRole.DOCTOR ? 'bg-blue-500 text-white' : 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-white')}`}>
                        {msg.isError ? <AlertTriangle size={14} /> : <Bot size={16} />}
                    </div>
                )}
                
                <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative ${
                  msg.sender === 'user' 
                    ? 'bg-gray-900 text-white rounded-tr-none' 
                    : msg.isError 
                        ? 'bg-red-50 text-red-600 border border-red-100 rounded-tl-none'
                        : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'
                }`}>
                   {msg.text.split('\n').map((line, i) => (
                     <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
                   ))}
                   <span className={`text-[9px] absolute bottom-1 ${msg.sender === 'user' ? 'left-3 text-gray-400' : 'right-3 text-gray-300'}`}>
                        {msg.time}
                   </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
               <div className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center animate-pulse">
                    <Bot size={14} className="text-emerald-600" />
                 </div>
                 <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex items-center gap-1.5 w-16">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-200"></span>
                 </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions (Suggestions) */}
          <div className="bg-[#f8fafc] px-4 py-2 border-t border-gray-100 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2">
            {suggestions.map((s, i) => (
                <button 
                    key={i} 
                    onClick={() => handleSend(s)}
                    className={`inline-flex items-center px-3 py-1.5 bg-white border rounded-full text-xs font-bold transition-colors shadow-sm snap-start ${userRole === UserRole.DOCTOR ? 'border-blue-100 text-blue-700 hover:bg-blue-50' : 'border-emerald-100 text-emerald-700 hover:bg-emerald-50'}`}
                >
                    {s}
                </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-100 relative z-20">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex items-center gap-2 bg-gray-50 rounded-[1.5rem] px-2 py-2 border border-gray-200 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 transition-all"
            >
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اكتب سؤالك هنا..."
                className="flex-1 bg-transparent border-none outline-none text-sm px-3 text-gray-700 placeholder-gray-400 font-bold"
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isTyping}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all transform duration-200 ${input.trim() ? 'bg-gray-900 text-white shadow-lg hover:scale-110 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
              >
                {isTyping ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className={input.trim() ? 'ml-0.5' : ''} />}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <div className="group relative pointer-events-auto">
        <button
            onClick={() => setIsOpen(!isOpen)}
            className={`
                flex items-center justify-center w-16 h-16 rounded-full shadow-2xl transition-all duration-500 ease-out transform hover:scale-110 active:scale-95
                ${isOpen ? 'bg-gray-900 rotate-90' : userRole === UserRole.DOCTOR ? 'bg-blue-600' : 'bg-gradient-to-tr from-gray-900 to-emerald-900 hover:rotate-12'}
            `}
        >
            {isOpen ? (
                <X size={28} className="text-white" />
            ) : (
                <MessageSquare size={32} className="text-white fill-current" />
            )}
        </button>
      </div>
    </div>
  );
};

export default VetBot;
