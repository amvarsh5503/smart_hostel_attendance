import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';

// Pages
import Home from './pages/Home';
import Auth from './pages/Auth';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminRegisterUser from './pages/AdminRegisterUser';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) return null; // Or a themed loader

  // Protected Route wrapper
  const RequireAuth = ({ children, allowedRole }) => {
    if (!user) {
      return <Navigate to="/auth" />;
    }
    if (allowedRole && user.role !== allowedRole) {
      return <Navigate to="/" />;
    }
    return children;
  };

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth setUser={setUser} />} />
            
            {/* Student Protected Routes */}
            <Route 
              path="/student" 
              element={
                <RequireAuth allowedRole="student">
                  <StudentDashboard onLogout={handleLogout} />
                </RequireAuth>
              } 
            />

            {/* Admin Protected Routes */}
            <Route 
              path="/admin" 
              element={
                <RequireAuth allowedRole="admin">
                  <AdminDashboard />
                </RequireAuth>
              } 
            />
            <Route 
              path="/admin/register" 
              element={
                <RequireAuth allowedRole="admin">
                  <AdminRegisterUser />
                </RequireAuth>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="py-12 border-t border-white/5 bg-black/40 backdrop-blur-sm">
          <div className="container mx-auto px-6 text-center">
             <p className="text-sm text-muted-foreground font-medium uppercase tracking-[0.2em]">
               Smart Hostel &copy; 2024 &bull; Attendance Management System
             </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
