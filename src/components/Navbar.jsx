import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <>
      {/* MANA SHU SIZNING TOPBARINGIZ */}
      <div className="relative flex justify-center items-center px-4 sm:px-[5%] md:px-[10%] py-3 sm:py-4 md:py-0 h-auto md:h-[70px] bg-gradient-to-r from-gray-100 via-gray-400 to-gray-200 border-b border-gray-300">
        <i className="bx bxr-moustache text-2xl sm:text-3xl md:text-4xl text-gray-900 mr-2 md:absolute md:left-[10%]"></i>
        <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold text-blue-700 tracking-tight text-center">
          Azizjon<span className="text-emerald-600"> Sartarosh</span>
        </h1>
      </div>

      {/* PASTDAGI NAVIGATION (mobil uchun qulay, doim markazda) */}
      <nav className="fixed inset-x-0 bottom-4 sm:bottom-6 flex justify-center z-[9999] pointer-events-none">
        <div className="pointer-events-auto w-[95%] sm:w-[90%] max-w-[420px] bg-white shadow-2xl rounded-2xl py-3 sm:py-3 px-6 sm:px-8 flex justify-between items-center border border-gray-200">
          <Link title="Xabar" to="/" className="text-gray-700 hover:text-emerald-700 active:text-emerald-900 flex flex-col items-center transition-colors flex-1">
            <i className='bx bx-message-dots text-xl sm:text-2xl mb-1'></i>
            <span className="text-[10px] sm:text-[11px] font-bold">XABAR</span>
          </Link>
          <Link title="Qarzlar" to="/qarz" className="text-gray-700 hover:text-purple-700 active:text-purple-900 flex flex-col items-center transition-colors flex-1">
            <i className='bx bx-money-withdraw text-xl sm:text-2xl mb-1'></i>
            <span className="text-[10px] sm:text-[11px] font-bold">QARZ</span>
          </Link>
          <Link title="Bosh sahifa" to="/" className="text-gray-700 hover:text-blue-700 active:text-blue-900 flex flex-col items-center transition-colors flex-1">
            <i className='bx bx-home text-xl sm:text-2xl mb-1'></i>
            <span className="text-[10px] sm:text-[11px] font-bold">UY</span>
          </Link>
          <Link title="Admin" to="/admin" className="text-gray-700 hover:text-indigo-700 active:text-indigo-900 flex flex-col items-center transition-colors flex-1">
            <i className='bx bx-user-circle text-xl sm:text-2xl mb-1'></i>
            <span className="text-[10px] sm:text-[11px] font-bold">ADMIN</span>
          </Link>
        </div>
      </nav>
    </>
  );
};

export default Navbar;