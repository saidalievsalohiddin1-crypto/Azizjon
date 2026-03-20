import React, { useState } from 'react';

const Qarz = () => {
  const [showPayment, setShowPayment] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    telegram: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // LocalStorage ga saqlash
      const qarzMessages = JSON.parse(localStorage.getItem('qarzMessages')) || [];
      const newMessage = {
        ...formData,
        date: new Date().toLocaleString('uz-UZ'),
        hasImage: e.target.querySelector('input[type="file"]').files[0] ? true : false
      };
      qarzMessages.unshift(newMessage); // Yangi xabarni tepaga qo'shish
      localStorage.setItem('qarzMessages', JSON.stringify(qarzMessages));

      // Telegram bot orqali xabar yuborish
      const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN || 'YOUR_BOT_TOKEN'; // BotFather dan olingan token
      const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID || 'YOUR_CHAT_ID'; // Admin chat ID
      
      const message = `💰 *QARZ TO'LASH*\n\n👤 *Ism:* ${formData.firstName}\n👤 *Familiya:* ${formData.lastName}\n📱 *Telefon:* ${formData.phone}\n💬 *Telegram:* ${formData.telegram || 'Kiritilmagan'}\n💬 *Xabar:* ${formData.message || 'Yo\'q'}\n\n⏰ *Vaqt:* ${new Date().toLocaleString('uz-UZ')}\n\n📎 Chek rasmi ilova qilingan`;

      const formDataToSend = new FormData();
      formDataToSend.append('chat_id', chatId);
      formDataToSend.append('caption', message);
      formDataToSend.append('parse_mode', 'Markdown');
      
      // Agar rasm tanlangan bo'lsa
      const fileInput = e.target.querySelector('input[type="file"]');
      if (fileInput.files[0]) {
        formDataToSend.append('photo', fileInput.files[0]);
        
        const response = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
          method: 'POST',
          body: formDataToSend
        });
        
        if (response.ok) {
          alert('✅ To\'lov ma\'lumotlari muvaffaqiyatli yuborildi! Tez orada siz bilan bog\'lanamiz.');
          setShowPayment(false);
          setFormData({ firstName: '', lastName: '', phone: '', telegram: '', message: '' });
        } else {
          alert('✅ Ma\'lumotlar saqlandi! Telegram bot sozlanmagan, admin panelidan ko\'ring.');
          setShowPayment(false);
          setFormData({ firstName: '', lastName: '', phone: '', telegram: '', message: '' });
        }
      } else {
        // Faqat text xabar
        const textData = new URLSearchParams();
        textData.append('chat_id', chatId);
        textData.append('text', message);
        textData.append('parse_mode', 'Markdown');
        
        const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: textData
        });
        
        if (response.ok) {
          alert('✅ To\'lov ma\'lumotlari muvaffaqiyatli yuborildi! Tez orada siz bilan bog\'lanamiz.');
          setShowPayment(false);
          setFormData({ firstName: '', lastName: '', phone: '', telegram: '', message: '' });
        } else {
          alert('✅ Ma\'lumotlar saqlandi! Telegram bot sozlanmagan, admin paneladan ko\'ring.');
          setShowPayment(false);
          setFormData({ firstName: '', lastName: '', phone: '', telegram: '', message: '' });
        }
      }
    } catch (error) {
      console.error('Xatolik:', error);
      alert('❌ Xatolik yuz berdi. Ma\'lumotlar saqlandi, admin paneladan ko\'ring.');
      setShowPayment(false);
      setFormData({ firstName: '', lastName: '', phone: '', telegram: '', message: '' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
      {/* --- KARTA DIZAYNI (DORIXONA STYLE) --- */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-indigo-600 via-purple-700 to-slate-900 h-[280px] sm:h-[350px] md:h-[400px] shadow-2xl group mb-8 sm:mb-10">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        
        <div className="relative z-10 p-4 sm:p-8 md:p-12 flex flex-col justify-between h-full text-white">
          <div>
            <span className="bg-white/20 w-fit px-3 sm:px-4 py-1 rounded-full text-[10px] sm:text-xs font-bold mb-3 sm:mb-4 backdrop-blur-md uppercase tracking-widest">To'lov Tizimi</span>
            <h2 className="text-xl sm:text-3xl md:text-5xl font-black mb-2 sm:mb-4 leading-tight">Qarzni <span className="text-yellow-400">Onlayn</span> To'lang</h2>
            <p className="text-xs sm:text-base md:text-lg max-w-sm mb-3 sm:mb-4 text-purple-100 opacity-90">Sartaroshxona xizmati uchun to'lovni masofadan amalga oshiring.</p>
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
            <button 
              onClick={() => setShowPayment(true)}
              className="bg-yellow-400 text-indigo-900 font-bold px-4 sm:px-8 py-2 sm:py-4 rounded-xl sm:rounded-2xl w-fit shadow-lg hover:bg-white hover:scale-105 active:scale-95 transition-all flex items-center gap-2 text-sm sm:text-base"
            >
              <i className='bx bx-credit-card text-xl sm:text-2xl'></i> To'lash
            </button>
            <div className="flex -space-x-2">
              <div className="w-12 h-12 rounded-full border-2 border-white bg-orange-500 flex items-center justify-center text-sm font-bold shadow-lg">UZ</div>
              <div className="w-12 h-12 rounded-full border-2 border-white bg-blue-500 flex items-center justify-center text-sm font-bold shadow-lg">HUMO</div>
            </div>
          </div>
        </div>

        {/* Chip va Karta dekoratsiyasi */}
        <div className="absolute top-8 sm:top-12 right-8 sm:right-12 w-12 sm:w-16 h-9 sm:h-12 bg-yellow-200/20 rounded-lg backdrop-blur-md border border-white/30"></div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      {/* --- TO'LOV FORMASI (MODAL) --- */}
      {showPayment && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[10000] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 w-full max-w-lg rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl border border-white/20">
            <div className="flex justify-between items-center mb-4 sm:mb-6">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-800">To'lov ma'lumotlari</h3>
              <button onClick={() => setShowPayment(false)} className="text-2xl sm:text-3xl text-slate-400 hover:text-red-500 active:scale-90 transition-transform">&times;</button>
            </div>

            <div className="bg-white/80 p-4 sm:p-6 rounded-2xl mb-4 sm:mb-6 border-2 border-dashed border-indigo-200 backdrop-blur-sm">
              <p className="text-xs sm:text-sm text-slate-500 mb-1">Karta raqami:</p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg sm:text-xl font-mono font-bold text-indigo-700 break-all">9860 0824 9677 6111</span>
                <button onClick={() => navigator.clipboard.writeText('9860082496776111')} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg active:bg-indigo-100 transition-all shrink-0">
                  <i className='bx bx-copy text-lg sm:text-xl'></i>
                </button>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-2 italic">Egasi: Bobomurodov Azizbek</p>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-3 sm:space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" 
                  placeholder="Ism" 
                  className="w-full p-3 sm:p-4 bg-white/80 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm sm:text-base backdrop-blur-sm" 
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  required 
                />
                <input 
                  type="text" 
                  placeholder="Familiya" 
                  className="w-full p-3 sm:p-4 bg-white/80 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm sm:text-base backdrop-blur-sm" 
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  required 
                />
              </div>
              <input 
                type="tel" 
                placeholder="Telefon raqam" 
                className="w-full p-3 sm:p-4 bg-white/80 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm sm:text-base backdrop-blur-sm" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required 
              />
              <input 
                type="text" 
                placeholder="Telegram (@username yoki raqam)" 
                className="w-full p-3 sm:p-4 bg-white/80 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm sm:text-base backdrop-blur-sm" 
                value={formData.telegram}
                onChange={(e) => setFormData({...formData, telegram: e.target.value})}
              />
              <textarea 
                placeholder="Qo'shimcha xabar (ixtiyoriy)" 
                className="w-full p-3 sm:p-4 bg-white/80 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm sm:text-base backdrop-blur-sm resize-none" 
                rows="3"
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
              ></textarea>
              
              <div className="relative border-2 border-dashed border-slate-200 p-6 sm:p-8 rounded-xl text-center hover:bg-white/50 transition-all cursor-pointer backdrop-blur-sm">
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" required />
                <i className='bx bx-cloud-upload text-3xl sm:text-4xl text-slate-300 mb-2 block'></i>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Chek rasmini yuklang</p>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-indigo-600 text-white py-3 sm:py-4 rounded-xl font-bold hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 text-sm sm:text-base flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Yuborilmoqda...
                  </>
                ) : (
                  'Yuborish'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Qarz;