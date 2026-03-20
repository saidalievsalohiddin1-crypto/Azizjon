import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// ==================== KONSTANTALAR ====================
const WORK_START = 8 * 60 + 45; // 8:45
const WORK_END = 18 * 60 + 25;  // 18:25
const SLOT_DURATION = 25;       // 25 minut

const SERVICES = {
  shaving: { name: 'Soch olish', duration: 25 },
  hair_beard: { name: 'Soch va soqol olish', duration: 50 }
};

const Home = () => {
  // ==================== STATE (HOZIRGI HOLAT) ====================
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedService, setSelectedService] = useState('shaving');
  
  // Modallar uchun holat
  const [bookingModal, setBookingModal] = useState(false);
  const [messageModal, setMessageModal] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [statusModal, setStatusModal] = useState({ open: false, type: '', title: '', msg: '' });

  // Form ma'lumotlari
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [msgData, setMsgData] = useState({ name: '', phone: '', text: '' });
  const [myBooking, setMyBooking] = useState(null);

  // ==================== LOGIKA (FUNKSIYALAR) ====================
  // 1. Vaqt slotlarini generatsiya qilish
  useEffect(() => {
    const generatedSlots = [];
    for (let time = WORK_START; time < WORK_END; time += SLOT_DURATION) {
      const hours = Math.floor(time / 60);
      const mins = time % 60;
      generatedSlots.push(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
    }
    setSlots(generatedSlots);
  }, [selectedService]);

  // 1.1. Foydalanuvchining oxirgi navbatini localStorage'dan olish
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('myBooking'));
    if (stored) {
      setMyBooking(stored);
    }
  }, []);

  // 2. Band qilingan vaqtlarni LocalStorage'dan olish
  const getBookedSlots = (dateStr) => {
    const allBookings = JSON.parse(localStorage.getItem('bookings')) || {};
    return allBookings[dateStr] || [];
  };

  // 3. Ochiratni saqlash
  const handleBooking = (e) => {
    e.preventDefault();
    if (!selectedTime) return;

    const dateStr = selectedDate.toISOString().split('T')[0];
    const allBookings = JSON.parse(localStorage.getItem('bookings')) || {};
    const dayBookings = allBookings[dateStr] || [];

    const newBooking = {
      time: selectedTime,
      name: formData.name,
      phone: formData.phone,
      service: selectedService,
      duration: SERVICES[selectedService].duration,
      timestamp: new Date().getTime()
    };

    allBookings[dateStr] = [...dayBookings, newBooking];
    localStorage.setItem('bookings', JSON.stringify(allBookings));

    // Foydalanuvchining o'z navbatini saqlab qo'yish
    const my = { ...newBooking, date: dateStr };
    localStorage.setItem('myBooking', JSON.stringify(my));
    setMyBooking(my);

    setBookingModal(false);
    showStatus('success', 'Muvaffaqiyatli!', `${selectedTime} vaqtiga ${SERVICES[selectedService].name} uchun ochiratga yozildingiz.`);
    setFormData({ name: '', phone: '' });
    setSelectedTime(null);
    setContactModal(true);
  };

  // 3.1. Navbatni bekor qilish
  const cancelMyBooking = () => {
    if (!myBooking) return;

    const allBookings = JSON.parse(localStorage.getItem('bookings')) || {};
    const dayList = allBookings[myBooking.date] || [];
    allBookings[myBooking.date] = dayList.filter(
      (b) => !(b.time === myBooking.time && b.phone === myBooking.phone && b.name === myBooking.name)
    );
    localStorage.setItem('bookings', JSON.stringify(allBookings));

    localStorage.removeItem('myBooking');
    setMyBooking(null);

    showStatus('success', "Bekor qilindi", `${myBooking.time} dagi navbatingiz bekor qilindi.`);
  };

  // 4. Xabar yuborish
  const handleSendMessage = (e) => {
    e.preventDefault();
    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    messages.push({ ...msgData, date: new Date().toLocaleString() });
    localStorage.setItem('messages', JSON.stringify(messages));
    
    setMessageModal(false);
    showStatus('success', 'Yuborildi!', 'Xabaringiz Azizjonga yetkazildi.');
    setMsgData({ name: '', phone: '', text: '' });
  };

  // 5. Status modalini ko'rsatish
  const showStatus = (type, title, msg) => {
    setStatusModal({ open: true, type, title, msg });
  };

  const dateStr = selectedDate.toISOString().split('T')[0];
  const bookedSlots = getBookedSlots(dateStr);
  const isAllBooked = slots.length > 0 && slots.every(time => bookedSlots.some(b => b.time === time));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

            {isAllBooked && (
  <div className="mb-6 p-4 bg-orange-100 border-l-4 border-orange-500 text-orange-700 animate-pulse">
    <p className="font-bold flex items-center gap-2">
      <i className='bx bx-info-circle'></i> Bugunga navbatlar to'ldi!
    </p>
    <p className="text-sm">Ertangi kun uchun navbat olishingiz mumkin.</p>
  </div>
)}
      {/* Sarlavha va Sana */}
      <div className="text-center mb-8 sm:mb-10 animate-[fadeIn_0.5s_ease-out]">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Navbat oling</h2>
        <div className="bg-white inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2 rounded-full shadow-md border border-gray-100">
          <i className='bx bx-calendar text-emerald-500 text-lg sm:text-xl'></i>
          <span className="font-semibold text-sm sm:text-base text-gray-700">{selectedDate.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Mening navbatim (agar bo'lsa) */}
      {myBooking && (
        <div className="mb-6 sm:mb-8 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-1 text-emerald-500 text-2xl">
              <i className='bx bx-time-five'></i>
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-700">Sizning navbatingiz</p>
              <p className="text-base sm:text-lg font-bold text-gray-900">
                {myBooking.date} • {myBooking.time}
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Xizmat: {SERVICES[myBooking.service]?.name || myBooking.service}
              </p>
              <p className="text-xs sm:text-sm text-gray-600">
                Telefon: <span className="font-mono font-semibold">{myBooking.phone}</span>
              </p>
            </div>
          </div>
          <button
            onClick={cancelMyBooking}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm sm:text-base font-semibold hover:bg-red-100 active:bg-red-200 transition-all"
          >
            Navbatni bekor qilish
          </button>
        </div>
      )}

      {/* Xizmat tanlash */}
      <div className="mb-6 text-center">
        <h3 className="text-lg font-bold mb-6">Xizmatni tanlang:</h3>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <button 
            onClick={() => setSelectedService('shaving')} 
            className={`px-8 py-4 rounded-2xl font-bold transition-all transform hover:scale-105 shadow-lg text-lg flex items-center justify-center gap-3 ${selectedService === 'shaving' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
          >
            <i className='bx bx-shower text-2xl'></i> Soch olish (25 min)
          </button>
          <button 
            onClick={() => setSelectedService('hair_beard')} 
            className={`px-8 py-4 rounded-2xl font-bold transition-all transform hover:scale-105 shadow-lg text-lg flex items-center justify-center gap-3 ${selectedService === 'hair_beard' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-800 hover:bg-blue-200'}`}
          >
            <i className='bx bx-cut text-2xl'></i> Soch va soqol olish (50 min)
          </button>
        </div>
      </div>

      {/* Vaqt Grid (Slots) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 mb-8 sm:mb-12">
        {slots.map((time) => {
          const duration = SERVICES[selectedService].duration;
          const timeInMin = parseInt(time.split(':')[0]) * 60 + parseInt(time.split(':')[1]);
          const isBooked = bookedSlots.some(b => {
            const bDuration = b.duration || 40; // fallback
            const bTimeInMin = parseInt(b.time.split(':')[0]) * 60 + parseInt(b.time.split(':')[1]);
            return !(timeInMin + duration <= bTimeInMin || bTimeInMin + bDuration <= timeInMin);
          });
          return (
            <button
              key={time}
              disabled={isBooked}
              onClick={() => { setSelectedTime(time); setBookingModal(true); }}
              className={`p-3 sm:p-4 rounded-xl font-bold transition-all duration-200 transform hover:scale-105 flex flex-col items-center gap-1 sm:gap-2 shadow-sm text-sm sm:text-base
                ${isBooked 
                  ? 'bg-red-50 text-red-400 cursor-not-allowed border border-red-100' 
                  : 'bg-white text-blue-700 border-2 border-blue-100 hover:border-blue-500 hover:bg-blue-50 active:border-blue-600'}`}
            >
              <span className="font-bold">{time}</span>
              <span className="text-[10px] sm:text-xs uppercase">{isBooked ? 'Band' : 'Bo\'sh'}</span>
            </button>
          );
        })}
      </div>

      {/* Pastki tugmalar */}
      <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
        <button 
          onClick={() => setMessageModal(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-500 text-white px-6 sm:px-8 py-3 sm:py-3 rounded-xl font-bold hover:bg-emerald-600 active:bg-emerald-700 shadow-lg transition-all text-sm sm:text-base"
        >
          <i className='bx bx-message-dots text-lg sm:text-xl'></i> Xabar
        </button>
        <Link 
          to="/qarz"
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-purple-600 text-white px-6 sm:px-8 py-3 sm:py-3 rounded-xl font-bold hover:bg-purple-700 active:bg-purple-800 shadow-lg transition-all text-sm sm:text-base"
        >
          <i className='bx bx-wallet text-lg sm:text-xl'></i> Qarz
        </Link>
        <Link 
          to="/admin"
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 sm:px-8 py-3 sm:py-3 rounded-xl font-bold hover:bg-indigo-700 active:bg-indigo-800 shadow-lg transition-all text-sm sm:text-base"
        >
          <i className='bx bx-user-circle text-lg sm:text-xl'></i> Admin
        </Link>
      </div>

      {/* --- MODALLAR --- */}

      {/* 1. Ochirat olish modali */}
      {bookingModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-[100] backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-4 sm:p-8 max-w-md w-full animate-[slideIn_0.3s_ease-out] my-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center gap-2">
              <i className='bx bx-time text-blue-600'></i> {selectedTime} vaqt - {SERVICES[selectedService].name}
            </h2>
            <form onSubmit={handleBooking} className="space-y-3 sm:space-y-4">
              <input 
                type="text" required placeholder="Ismingiz" 
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-base"
                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
              <input 
                type="tel" required placeholder="901234567" 
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-base"
                value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
              <div className="flex gap-2 sm:gap-3 pt-2">
                <button type="button" onClick={() => setBookingModal(false)} className="flex-1 px-3 sm:px-4 py-2 sm:py-3 bg-gray-100 text-gray-600 rounded-xl font-bold text-sm sm:text-base active:bg-gray-200">Bekor</button>
                <button type="submit" className="flex-1 px-3 sm:px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 active:bg-blue-800 transition-all text-sm sm:text-base">Tasdiqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Xabar yuborish modali */}
      {messageModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-[100] backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl p-4 sm:p-8 max-w-md w-full my-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 italic">Azizjonga xabar</h2>
            <form onSubmit={handleSendMessage} className="space-y-3 sm:space-y-4">
              <input 
                type="text" required placeholder="Ismingiz" 
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-base"
                value={msgData.name} onChange={(e) => setMsgData({...msgData, name: e.target.value})}
              />
              <input 
                type="tel" placeholder="Telefon (ixtiyoriy)" 
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-base"
                value={msgData.phone} onChange={(e) => setMsgData({...msgData, phone: e.target.value})}
              />
              <textarea 
                required placeholder="Xabar matni..." 
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-base min-h-[100px] resize-none"
                value={msgData.text} onChange={(e) => setMsgData({...msgData, text: e.target.value})}
              ></textarea>
              <p className="text-sm text-gray-600 mt-2">Agar javob bo'lmasa, quyidagi raqamga murojat qiling: <strong>+998 99 753 8220</strong></p>
              <div className="flex gap-2 sm:gap-3">
                <button type="button" onClick={() => setMessageModal(false)} className="flex-1 py-2 sm:py-3 text-gray-500 font-bold text-sm sm:text-base active:bg-gray-100 rounded-lg">Yopish</button>
                <button type="submit" className="flex-1 py-2 sm:py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 active:bg-emerald-700 text-sm sm:text-base">Yuborish</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Status (Success/Error) modali */}
      {statusModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-[110]">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-xs w-full text-center">
            <div className={`text-5xl sm:text-6xl mb-3 sm:mb-4 ${statusModal.type === 'success' ? 'text-emerald-500' : 'text-red-500'}`}>
              <i className={statusModal.type === 'success' ? 'bx bxs-check-circle' : 'bx bxs-error-circle'}></i>
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">{statusModal.title}</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-6">{statusModal.msg}</p>
            <button onClick={() => setStatusModal({ ...statusModal, open: false })} className="w-full py-2 sm:py-3 bg-gray-900 text-white rounded-xl font-bold active:bg-gray-800 text-sm sm:text-base">OK</button>
          </div>
        </div>
      )}

      {/* 4. Aloqa modali */}
      {contactModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-[120]">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center">
            <div className="text-5xl sm:text-6xl mb-3 sm:mb-4 text-blue-500">
              <i className='bx bx-phone-call'></i>
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">Aloqa</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4">Agar savollaringiz bo'lsa, Azizjon bilan bog'laning:</p>
            <p className="text-xl sm:text-2xl font-mono font-bold text-blue-600 mb-6">+998 99 753 8220</p>
            <div className="flex gap-3">
              <button
                onClick={() => setContactModal(false)}
                className="flex-1 py-2 sm:py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 active:bg-blue-800 transition-all text-sm sm:text-base"
              >
                Yopish
              </button>
              <a
                href="tel:+998997538220"
                className="flex-1 py-2 sm:py-3 bg-white text-blue-600 border border-blue-200 rounded-xl font-bold hover:bg-blue-50 active:bg-blue-100 transition-all text-sm sm:text-base text-center"
              >
                Qo'ng'iroq
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;