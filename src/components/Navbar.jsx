import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, User, LayoutDashboard, ScanFace } from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    onLogout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-black/60 backdrop-blur-md py-2 shadow-xl border-b border-white/5' : 'bg-transparent py-4'
    }`}>
      <div className="container mx-auto px-6 flex items-center justify-between">
        <Link 
          to="/" 
          className="flex items-center gap-2 group transition-all"
          onClick={() => setIsOpen(false)}
        >
          <img
            src="/logo.png"
            alt="Smart Hostel Logo"
            className="w-9 h-9 rounded-xl object-cover shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-all"
          />
          <span className="text-lg font-bold tracking-tight">
            Smart<span className="text-gradient-cyan">Hostel</span>
          </span>
        </Link>
        
        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-8">
          <div className="flex items-center gap-6">
            <NavLink to="/" className={({ isActive }) => `text-sm font-medium transition-colors hover:text-cyan-400 ${isActive ? 'text-cyan-400' : 'text-muted-foreground'}`}>Home</NavLink>
            <NavLink to="/about" className={({ isActive }) => `text-sm font-medium transition-colors hover:text-cyan-400 ${isActive ? 'text-cyan-400' : 'text-muted-foreground'}`}>System</NavLink>
            <NavLink to="/features" className={({ isActive }) => `text-sm font-medium transition-colors hover:text-cyan-400 ${isActive ? 'text-cyan-400' : 'text-muted-foreground'}`}>Features</NavLink>
          </div>

          <div className="h-6 w-px bg-white/10 mx-2" />

          {!user ? (
            <Link 
              to="/auth" 
              className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
            >
              Sign In
            </Link>
          ) : (
            <div className="flex items-center gap-4">
               {user.role === 'admin' ? (
                 <Link to="/admin" className="flex items-center gap-2 text-sm font-bold text-indigo-400 bg-indigo-500/10 px-4 py-2 rounded-xl border border-indigo-500/20 hover:bg-indigo-500/20 transition-all">
                    <LayoutDashboard size={16} /> Admin Panel
                 </Link>
               ) : (
                 <Link to="/student" className="flex items-center gap-2 text-sm font-bold text-cyan-400 bg-cyan-500/10 px-4 py-2 rounded-xl border border-cyan-500/20 hover:bg-cyan-500/20 transition-all">
                    <ScanFace size={16} /> Check-in
                 </Link>
               )}
               <button 
                onClick={handleLogout}
                className="p-2 text-muted-foreground hover:text-red-400 transition-colors"
               >
                 <LogOut size={20} />
               </button>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button 
          className="lg:hidden p-2 text-foreground"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`lg:hidden absolute top-full left-0 right-0 bg-black/95 backdrop-blur-xl border-b border-white/5 transition-all duration-300 overflow-hidden ${
        isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="container mx-auto px-6 py-8 flex flex-col gap-6">
          <NavLink to="/" onClick={() => setIsOpen(false)} className="text-lg font-medium">Home</NavLink>
          <NavLink to="/about" onClick={() => setIsOpen(false)} className="text-lg font-medium">System</NavLink>
          <NavLink to="/features" onClick={() => setIsOpen(false)} className="text-lg font-medium">Features</NavLink>
          
          <div className="h-px w-full bg-white/10" />

          {!user ? (
            <Link 
              to="/auth" 
              onClick={() => setIsOpen(false)}
              className="w-full py-4 bg-indigo-500 text-white rounded-xl font-bold text-center"
            >
              Sign In
            </Link>
          ) : (
            <div className="flex flex-col gap-4">
               <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
                     <User size={20} />
                  </div>
                  <div>
                    <p className="font-bold">{user.name}</p>
                    <p className="text-xs text-muted-foreground uppercase">{user.role}</p>
                  </div>
               </div>
               <button 
                onClick={handleLogout}
                className="w-full py-4 border border-white/10 rounded-xl text-red-400 font-bold flex items-center justify-center gap-2"
               >
                 <LogOut size={20} /> Sign Out
               </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
