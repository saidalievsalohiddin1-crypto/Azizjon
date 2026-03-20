import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
  const navigate = useNavigate();
  const [isLogged, setIsLogged] = useState(localStorage.getItem('adminLogged') === 'true');
  const [loginData, setLoginData] = useState({ user: '', pass: '' });
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState({});
  const [messages, setMessages] = useState([]);
  const [qarzMessages, setQarzMessages] = useState([]);

  useEffect(() => {
    // Ma'lumotlarni yuklash
    setBookings(JSON.parse(localStorage.getItem('bookings')) || {});
    setMessages(JSON.parse(localStorage.getItem('messages')) || []);
    setQarzMessages(JSON.parse(localStorage.getItem('qarzMessages')) || []);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.user === "Azizjon" && loginData.pass === "Sartarosh123") {
      localStorage.setItem('adminLogged', 'true');
      setIsLogged(true);
    } else {
      alert("Xato! Login yoki parol noto'g'ri.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminLogged');
    setIsLogged(false);
    navigate('/');
  };

  const deleteBooking = (time) => {
    if (window.confirm("O'chirib tashlansinmi?")) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const newBookings = { ...bookings };
      newBookings[dateStr] = newBookings[dateStr].filter(b => b.time !== time);
      setBookings(newBookings);
      localStorage.setItem('bookings', JSON.stringify(newBookings));
    }
  };

  const clearAllBookings = () => {
    if (window.confirm("Barcha navbatlarni o'chirib tashlansinmi?")) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const newBookings = { ...bookings };
      delete newBookings[dateStr];
      setBookings(newBookings);
      localStorage.setItem('bookings', JSON.stringify(newBookings));
    }
  };

  const dateStr = currentDate.toISOString().split('T')[0];
  const dayBookings = bookings[dateStr] || [];

  if (!isLogged) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6">Admin Panel</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="text" placeholder="Login" 
              className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base"
              onChange={(e) => setLoginData({...loginData, user: e.target.value})}
            />
            <input 
              type="password" placeholder="Parol" 
              className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-base"
              onChange={(e) => setLoginData({...loginData, pass: e.target.value})}
            />
            <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 active:bg-blue-800 transition-all text-base">Kirish</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
        <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <i className='bx bx-calendar-check text-blue-600 text-xl sm:text-2xl'></i> 
          <span className="text-lg sm:text-2xl">{currentDate.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </h2>
        <button onClick={handleLogout} className="w-full sm:w-auto bg-red-500 text-white px-4 sm:px-6 py-2 sm:py-2 rounded-lg font-bold hover:bg-red-600 active:bg-red-700 text-sm sm:text-base">Chiqish</button>
      </div>

      <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
        {/* Ochiratlar ro'yxati */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg sm:text-xl font-bold mb-4 text-gray-800">Bugungi Navbatlar</h3>
          <div className="space-y-2 sm:space-y-3">
            {dayBookings.length > 0 ? dayBookings.map((b, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-3 sm:p-4 bg-gray-50 rounded-xl border gap-2">
                <div className="min-w-0">
                  <span className="font-bold text-blue-600 block sm:inline sm:mr-3 text-sm sm:text-base">{b.time}</span>
                  <span className="font-semibold block sm:inline text-sm sm:text-base">{b.name}</span>
                  <p className="text-xs text-gray-500 mt-1 truncate">{b.phone}</p>
                </div>
                <button onClick={() => deleteBooking(b.time)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg active:bg-red-100 transition-all">
                  <i className='bx bx-trash text-lg sm:text-xl'></i>
                </button>
              </div>
            )) : <p className="text-center text-gray-400 py-8 sm:py-10 text-sm">Navbatlar yo'q</p>}
          </div>
        </div>

        {/* Xabarlar ro'yxati */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg sm:text-xl font-bold mb-4 text-emerald-600">Mijozlar Xabarlari</h3>
          <div className="space-y-2 sm:space-y-4 max-h-96 overflow-y-auto">
            {messages.map((m, i) => (
              <div key={i} className="p-3 sm:p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="font-bold text-emerald-800 text-sm sm:text-base">{m.name} <span className="text-[10px] text-gray-400">{m.date}</span></p>
                <p className="text-gray-700 text-xs sm:text-sm mt-1">{m.text}</p>
                {m.phone && <p className="text-gray-500 text-xs mt-1">Tel: {m.phone}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Qarz to'lash xabarlari */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg sm:text-xl font-bold mb-4 text-purple-600">💰 Qarz To'lash</h3>
          <div className="space-y-2 sm:space-y-4 max-h-96 overflow-y-auto">
            {qarzMessages.length > 0 ? qarzMessages.map((m, i) => (
              <div key={i} className="p-3 sm:p-4 bg-purple-50 rounded-xl border border-purple-100">
                <p className="font-bold text-purple-800 text-sm sm:text-base">
                  {m.firstName} {m.lastName} 
                  <span className="text-[10px] text-gray-400 ml-2">{m.date}</span>
                </p>
                <p className="text-gray-700 text-xs sm:text-sm mt-1">📱 {m.phone}</p>
                {m.telegram && <p className="text-gray-700 text-xs sm:text-sm">💬 {m.telegram}</p>}
                {m.message && <p className="text-gray-700 text-xs sm:text-sm mt-1">💬 {m.message}</p>}
                {m.hasImage && <p className="text-green-600 text-xs font-bold mt-1">📎 Chek rasmi bor</p>}
              </div>
            )) : <p className="text-center text-gray-400 py-8 text-sm">Qarz to'lash xabarlari yo'q</p>}
          </div>
        </div>
        
        <button onClick={clearAllBookings} className="md:col-span-3 text-xs sm:text-sm bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 active:bg-red-300 font-semibold w-full sm:w-auto transition-all">
          Bugungi hammasini o'chirish
        </button>
      </div>
    </div>
  );
};

export default Admin;