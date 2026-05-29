import { useState, useEffect } from 'react';
import { 
  Users, 
  MapPin, 
  Activity, 
  Settings, 
  Save, 
  CheckCircle, 
  AlertTriangle,
  RefreshCw,
  Search,
  ChevronRight,
  TrendingUp,
  History
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [geofence, setGeofence] = useState({ lat: '', lon: '', radius: '' });
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSettings();
    fetchLogs();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/settings/geofence', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setGeofence({
            lat: data.geofence.lat.toString(),
            lon: data.geofence.lon.toString(),
            radius: data.geofence.radius.toString()
        });
      }
    } catch (err) {
      console.error('Failed to fetch settings', err);
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/attendance/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setLogs(data);
    } catch (err) {
      console.error('Failed to fetch logs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaveStatus('Saving...');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/settings/geofence', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          lat: parseFloat(geofence.lat),
          lon: parseFloat(geofence.lon),
          radius: parseFloat(geofence.radius)
        })
      });

      if (res.ok) {
        setSaveStatus('Settings updated successfully');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (err) {
      setSaveStatus('Error saving settings');
    }
  };

  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setGeofence({
            ...geofence,
            lat: pos.coords.latitude.toFixed(6),
            lon: pos.coords.longitude.toFixed(6)
        });
      });
    }
  };

  const stats = {
    presents: logs.filter(l => l.status === 'Present').length,
    failures: logs.filter(l => l.status === 'Failed').length,
    students: new Set(logs.map(l => l.student?.id)).size
  };

  const filteredLogs = logs.filter(log => 
    log.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.student?.id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-28 pb-12 px-4 md:px-8 space-y-8 animate-fade-in relative overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Admin <span className="text-gradient-purple">Dashboard</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            System health and real-time attendance stream
          </p>
        </div>
        <div className="flex items-center gap-3">
            <Link 
              to="/admin/register" 
              className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/20"
            >
              Add New Student
            </Link>
            <button 
                onClick={fetchLogs}
                className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all text-muted-foreground hover:text-foreground"
            >
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400">
             <CheckCircle size={24} />
          </div>
          <div>
             <p className="text-2xl font-bold">{stats.presents}</p>
             <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Present Count</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400">
             <AlertTriangle size={24} />
          </div>
          <div>
             <p className="text-2xl font-bold">{stats.failures}</p>
             <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Failed Check-ins</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
             <Users size={24} />
          </div>
          <div>
             <p className="text-2xl font-bold">{stats.students}</p>
             <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Active Students</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Sidebar */}
        <div className="space-y-8">
          <div className="glass-panel p-6 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Settings className="text-indigo-400" size={20} /> Geofence Boundary
            </h3>
            
            <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground uppercase tracking-tight">Latitude</label>
                        <input 
                            value={geofence.lat}
                            onChange={e => setGeofence({...geofence, lat: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 transition-all"
                            placeholder="0.000000"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground uppercase tracking-tight">Longitude</label>
                        <input 
                            value={geofence.lon}
                            onChange={e => setGeofence({...geofence, lon: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 transition-all"
                            placeholder="0.000000"
                        />
                    </div>
                </div>
                
                <div className="space-y-1">
                    <label className="text-xs text-muted-foreground uppercase tracking-tight">Allowed Radius (Meters)</label>
                    <input 
                        type="number"
                        value={geofence.radius}
                        onChange={e => setGeofence({...geofence, radius: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500 transition-all"
                        placeholder="50"
                    />
                </div>

                <div className="pt-2 flex flex-col gap-3">
                    <button 
                        type="button"
                        onClick={useCurrentLocation}
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition-all flex items-center gap-1 self-start"
                    >
                        <MapPin size={12} /> Use My Current Location
                    </button>
                    <button 
                        className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95 flex items-center justify-center gap-2"
                    >
                        <Save size={16} /> Save Settings
                    </button>
                </div>
                {saveStatus && <p className="text-center text-xs text-green-400 font-medium">{saveStatus}</p>}
            </form>
          </div>

          <div className="glass-panel p-6 bg-gradient-to-br from-indigo-500/10 to-transparent">
             <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="text-indigo-400" size={24} />
                <h3 className="font-bold">Attendance Health</h3>
             </div>
             <div className="space-y-4">
                <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>SUCCESS RATE</span>
                        <span className="text-green-400">{logs.length ? ((stats.presents / logs.length) * 100).toFixed(0) : 0}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-green-500 transition-all duration-1000" 
                            style={{ width: `${logs.length ? (stats.presents / logs.length) * 100 : 0}%` }}
                        />
                    </div>
                </div>
             </div>
          </div>
        </div>

        {/* Main Log View */}
        <div className="lg:col-span-2 glass-panel flex flex-col min-h-[600px]">
          <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <History className="text-indigo-400" size={20} /> Live Attendance Feed
            </h3>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search students..."
                    className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all w-full md:w-64"
                />
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase tracking-wider border-b border-white/5">
                  <th className="px-6 py-4 font-semibold">Student</th>
                  <th className="px-6 py-4 font-semibold">Time</th>
                  <th className="px-6 py-4 font-semibold">Reason</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/20">
                          {log.student?.name?.[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{log.student?.name}</p>
                          <p className="text-xs text-muted-foreground">{log.student?.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                        <p className="text-sm">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{new Date(log.timestamp).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4 text-xs italic text-muted-foreground">
                        {log.reason}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        log.status === 'Present' 
                            ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}
                      >
                        {log.status === 'Present' ? 'VERIFIED' : 'DENIED'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                        <ChevronRight className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" size={16} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredLogs.length === 0 && !loading && (
                <div className="py-20 text-center space-y-3">
                    <Activity className="mx-auto text-muted-foreground/30" size={40} />
                    <p className="text-muted-foreground font-medium">No activity matching your search</p>
                </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
