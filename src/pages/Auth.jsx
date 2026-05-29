import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  ArrowRight, 
  Loader2,
  AlertCircle
} from 'lucide-react';

const Auth = ({ setUser }) => {
  const [role, setRole] = useState('student'); // student | admin
  const [formData, setFormData] = useState({ id: '', password: '' });
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: formData.id, password: formData.password })
      });
      
      const data = await response.json();

      if (response.ok) {
        if (data.role !== role) {
           setErrorMsg(`Access Denied: You are not authorized as ${role === 'admin' ? 'an admin' : 'a student'}.`);
           setLoading(false);
           return;
        }
        
        localStorage.setItem('currentUser', JSON.stringify(data));
        localStorage.setItem('token', data.token);
        setUser(data);
        navigate(role === 'student' ? '/student' : '/admin');
      } else {
        setErrorMsg(data.message || 'Invalid credentials');
      }
    } catch (err) {
      setErrorMsg('Backend server unreachable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute top-0 -right-4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

      <div className="w-full max-w-md glass-panel p-10 space-y-8 relative z-10 animate-fade-in-up">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 mb-4">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Smart <span className="text-gradient-purple">Hostel</span>
          </h1>
          <p className="text-muted-foreground">Secure Authentication Portal</p>
        </div>

        {/* Role Switcher */}
        <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
          <button 
            onClick={() => setRole('student')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              role === 'student' 
                ? 'bg-indigo-500 text-white shadow-lg' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User size={16} /> Student
          </button>
          <button 
            onClick={() => setRole('admin')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              role === 'admin' 
                ? 'bg-indigo-500 text-white shadow-lg' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ShieldCheck size={16} /> Admin
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm animate-shake">
            <AlertCircle size={18} /> {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <User size={14} /> {role === 'admin' ? 'Admin Identifier' : 'Student Email / ID'}
            </label>
            <input 
              required
              name="id"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-muted-foreground/30"
              placeholder={role === 'admin' ? 'ADM-XXXX' : 'ST-XXXX'}
              onChange={handleInputChange}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Lock size={14} /> Password
            </label>
            <input 
              required
              name="password"
              type="password"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-muted-foreground/30"
              placeholder="••••••••"
              onChange={handleInputChange}
            />
          </div>

          <button 
            disabled={loading}
            className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50 disabled:active:scale-100"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>Sign In <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          By signing in, you agree to our security protocols.
        </p>
      </div>
    </div>
  );
};

export default Auth;
