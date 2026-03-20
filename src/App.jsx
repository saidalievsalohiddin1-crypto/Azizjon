import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Qarz from './pages/Qarz';

function App() {
  return (
    <Router>

       <div className="min-h-screen bg-gray-50 pb-20 sm:pb-28"> 
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/qarz" element={<Qarz />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;