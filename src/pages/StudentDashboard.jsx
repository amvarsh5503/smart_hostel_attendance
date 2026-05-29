import { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  MapPin, 
  ScanFace, 
  CheckCircle, 
  AlertCircle, 
  History,
  Clock,
  LogOut
} from 'lucide-react';
import * as faceapi from 'face-api.js';

const StudentDashboard = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [logs, setLogs] = useState([]);
  const [step, setStep] = useState('idle'); // idle, scanning, verifying, success, error
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const videoRef = useRef(null);
  const detectInterval = useRef(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('currentUser'));
    if (storedUser) setUser(storedUser);
    fetchLogs();
    loadModels();

    return () => {
        if (detectInterval.current) clearInterval(detectInterval.current);
    };
  }, []);

  const loadModels = async () => {
    try {
      await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
      await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
      await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
    } catch (err) {
      console.error('FaceAPI Models failed to load', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/attendance/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setLogs(data);
    } catch (err) {
      console.error('Failed to fetch logs', err);
    }
  };

  const startAttendanceFlow = async () => {
    setStep('scanning');
    setErrorMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            startDetection();
        };
      }
    } catch (err) {
      setStep('error');
      setErrorMsg('Camera access denied');
    }
  };

  const startDetection = () => {
    if (detectInterval.current) clearInterval(detectInterval.current);
    detectInterval.current = setInterval(async () => {
      if (videoRef.current && videoRef.current.readyState === 4 && !loading) {
        const detections = await faceapi.detectSingleFace(videoRef.current, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.35 }));
        setFaceDetected(!!detections);
      }
    }, 400);
  };

  const captureAndVerify = async () => {
    if (detectInterval.current) clearInterval(detectInterval.current);
    setFaceDetected(false);
    setStep('verifying');

    // Helper to safely stop the camera stream
    const stopStream = () => {
      try {
        if (videoRef.current?.srcObject) {
          videoRef.current.srcObject.getTracks().forEach(t => t.stop());
          videoRef.current.srcObject = null;
        }
      } catch (_) {}
    };

    try {
      const detections = await faceapi.detectSingleFace(videoRef.current)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detections) {
        stopStream();
        setStep('error');
        setErrorMsg('No face detected. Please try again.');
        return;
      }

      // Wrap geolocation in a Promise with a 10-second timeout
      const getPosition = () => new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
          maximumAge: 0,
          enableHighAccuracy: false,
        });
      });

      let pos;
      try {
        pos = await getPosition();
      } catch (gpsErr) {
        stopStream();
        setStep('error');
        setErrorMsg('GPS access required. Please allow location access and try again.');
        return;
      }

      const payload = {
        id: user.id,
        descriptor: Array.from(detections.descriptor),
        location: {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        }
      };

      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/attendance/mark', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      stopStream();

      if (res.ok && data.match) {
        setStep('success');
        fetchLogs();
      } else {
        setStep('error');
        setErrorMsg(data.message || 'Verification Failed');
        fetchLogs();
      }

    } catch (err) {
      setStep('error');
      setErrorMsg(err.message || 'An unexpected error occurred.');
    }
  };

  const stats = {
    total: logs.length,
    present: logs.filter(l => l.status === 'Present').length,
    failed: logs.filter(l => l.status === 'Failed').length,
  };

  return (
    <div className="min-h-screen pt-28 pb-12 px-4 md:px-8 space-y-8 animate-fade-in relative overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Student <span className="text-gradient-cyan">Portal</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            Welcome back, <span className="text-foreground font-semibold">{user?.name}</span>
          </p>
        </div>
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all text-muted-foreground hover:text-foreground active:scale-95"
        >
          <LogOut size={18} /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Action Area */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-8 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400">
              <ScanFace size={32} />
            </div>
            
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-bold">Mark Attendance</h2>
              <p className="text-muted-foreground mt-2">
                Verify your identity and location in seconds using build-in biometric scan.
              </p>
            </div>

            <div className="relative aspect-square max-w-[320px] mx-auto overflow-hidden rounded-[40px] border-8 border-white/5 bg-black/40 flex items-center justify-center group shadow-2xl">
              {step === 'idle' && (
                <button 
                  onClick={startAttendanceFlow}
                  className="group/btn flex flex-col items-center gap-4 p-8 transition-all hover:scale-105"
                >
                  <div className="w-20 h-20 rounded-full bg-cyan-500 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.5)] group-hover/btn:shadow-[0_0_30px_rgba(6,182,212,0.7)] group-hover/btn:scale-110 transition-all">
                    <Camera className="text-white" size={32} />
                  </div>
                  <span className="font-bold text-cyan-400 uppercase tracking-widest text-xs">Start Verification</span>
                </button>
              )}

              {step === 'scanning' && (
                <div className="relative w-full h-full">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className={`w-full h-full object-cover transition-opacity duration-500 ${videoRef.current?.srcObject ? 'opacity-100' : 'opacity-0'}`} 
                  />
                  
                  {/* Circular Overlays */}
                  <div className={`absolute inset-0 border-[40px] border-black/20 pointer-events-none transition-all duration-500 ${faceDetected ? 'border-cyan-500/10' : ''}`} />
                  
                  <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 border-2 rounded-full transition-all duration-500 ${
                    faceDetected 
                      ? 'border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.3)] scale-105' 
                      : 'border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)]'
                  }`} />

                  {videoRef.current?.srcObject && <div className="scan-line" />}

                  {/* Integrated Shutter Button */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={captureAndVerify}
                      className={`group/shutter relative p-4 rounded-full transition-all duration-300 active:scale-90 ${
                        faceDetected 
                          ? 'bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.5)] scale-110' 
                          : 'bg-white/10 grayscale opacity-60'
                      }`}
                    >
                      <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping group-hover/shutter:hidden" />
                      <Camera className={`transition-transform duration-300 ${faceDetected ? 'rotate-0 scale-110' : '-rotate-12'}`} size={28} />
                      
                      {/* Label tooltip */}
                      <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md text-[10px] text-white px-3 py-1 rounded-full whitespace-nowrap opacity-0 group-hover/shutter:opacity-100 transition-opacity uppercase tracking-widest font-bold border border-white/10">
                        {faceDetected ? 'Verify Identity' : 'Positions Face'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {step === 'verifying' && (
                <div className="flex flex-col items-center gap-6 animate-pulse">
                   <div className="relative">
                      <Clock size={64} className="text-cyan-400" />
                      <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full" />
                   </div>
                   <div className="text-center space-y-1">
                      <p className="text-cyan-400 font-bold tracking-[0.3em] text-xs">ANALYZING DATA</p>
                      <p className="text-muted-foreground text-[10px] uppercase">Neural Match & GPS Lock</p>
                   </div>
                </div>
              )}

              {step === 'success' && (
                <div className="flex flex-col items-center gap-6 animate-fade-in">
                   <div className="relative">
                      <div className="absolute inset-0 bg-green-500/20 blur-2xl rounded-full animate-pulse" />
                      <CheckCircle size={80} className="text-green-500 relative z-10 drop-shadow-[0_0_15px_rgba(34,197,94,0.4)]" />
                   </div>
                   <div className="text-center space-y-2">
                     <h3 className="text-2xl font-bold text-green-400">Verified!</h3>
                     <button 
                        onClick={() => setStep('idle')} 
                        className="text-xs text-muted-foreground hover:text-white transition-colors underline underline-offset-4"
                      >
                        Back to dashboard
                      </button>
                   </div>
                </div>
              )}

              {step === 'error' && (
                 <div className="flex flex-col items-center gap-4 p-8 text-center animate-fade-in">
                    <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center text-red-500">
                       <AlertCircle size={40} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-red-400">Denied</h3>
                      <p className="text-xs text-red-400/80 max-w-[200px]">{errorMsg}</p>
                    </div>
                    <button 
                      onClick={() => setStep('idle')} 
                      className="px-8 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold text-xs mt-2 active:scale-95 transition-all shadow-lg shadow-red-500/20"
                    >
                      TRY AGAIN
                    </button>
                 </div>
              )}
            </div>
            
            <div className="flex items-center justify-center gap-6 pt-4 border-t border-white/5">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin size={14} className="text-blue-400" /> Geofencing Active
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ScanFace size={14} className="text-violet-400" /> Face-ID Required
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar / Stats */}
        <div className="space-y-8">
          <div className="glass-panel p-6 space-y-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <History className="text-indigo-400" size={18} /> Attendance Stats
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-2xl font-bold text-cyan-400">{stats.present}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Present</p>
              </div>
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-2xl font-bold text-red-400">{stats.failed}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Failed</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-muted-foreground mb-4">Verification logs</p>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {logs.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground text-sm italic">No recent history</p>
                ) : (
                  logs.map((log) => (
                    <div key={log._id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${log.status === 'Present' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'}`} />
                        <div>
                          <p className="text-sm font-medium">{new Date(log.timestamp).toLocaleDateString()}</p>
                          <p className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${log.status === 'Present' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        {log.status === 'Present' ? 'SUCCESS' : 'FAILED'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
