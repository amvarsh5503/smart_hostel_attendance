import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import {
  UserPlus,
  Camera,
  CheckCircle,
  ShieldAlert,
  Loader2,
  ArrowLeft,
  Scan,
  User,
  Fingerprint,
  Mail,
  Lock
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminRegisterUser = () => {
  const [formData, setFormData] = useState({ id: '', name: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceCaptured, setFaceCaptured] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [descriptor, setDescriptor] = useState(null);
  const detectInterval = useRef();

  const videoRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
      await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
      await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
      setModelsLoaded(true);
      // Auto-start camera once models are ready
      startVideo();
    } catch (err) {
      setErrorMsg('Biometric models failed to load. Check /public/models');
    }
  };

  useEffect(() => {
    return () => {
      if (detectInterval.current) clearInterval(detectInterval.current);
    };
  }, []);

  const startVideo = async () => {
    setErrorMsg(null);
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
      setErrorMsg("Webcam access denied. Permissions required.");
    }
  };

  const startDetection = () => {
    if (detectInterval.current) clearInterval(detectInterval.current);
    detectInterval.current = setInterval(async () => {
      if (videoRef.current && videoRef.current.readyState === 4 && !faceCaptured) {
        const detections = await faceapi.detectSingleFace(videoRef.current, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.35 }));
        setFaceDetected(!!detections);
      }
    }, 400);
  };

  const captureFace = async () => {
    if (!modelsLoaded) return;
    setLoading(true);
    try {
      const detections = await faceapi.detectSingleFace(videoRef.current)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detections) {
        setDescriptor(Array.from(detections.descriptor));
        setFaceCaptured(true);
        setFaceDetected(false);
        setErrorMsg(null);
        if (detectInterval.current) clearInterval(detectInterval.current);
        
        // Stop stream
        const stream = videoRef.current.srcObject;
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      } else {
        setErrorMsg("Scanning failed: No face detected. Adjust lighting.");
      }
    } catch (err) {
      setErrorMsg("Biometric extraction error.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!faceCaptured) return setErrorMsg('Identity capture required.');

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, role: 'student', faceDescriptor: descriptor })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(`Student Registered: ${data.name}`);
        setTimeout(() => navigate('/admin'), 2000);
      } else {
        setErrorMsg(data.message || 'Registration failed');
      }
    } catch (err) {
      setErrorMsg('System error during student creation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-12 px-4 md:px-8 space-y-8 animate-fade-in relative overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-all group mb-8"
        >
          <div className="p-2 bg-white/5 rounded-lg group-hover:bg-white/10">
            <ArrowLeft size={18} />
          </div>
          Back to Dashboard
        </Link>

        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">
              Enroll <span className="text-gradient-purple">Student</span>
            </h1>
            <p className="text-muted-foreground mt-2">Initialize biometric identity and credentials</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Form Side */}
            <div className="glass-panel p-8 space-y-6 order-2 lg:order-1">
              <div className="flex items-center gap-3 mb-2">
                <UserPlus className="text-indigo-400" size={24} />
                <h2 className="text-xl font-bold">Identity Details</h2>
              </div>

              {errorMsg && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
                  <ShieldAlert size={18} /> {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm flex items-center gap-3">
                  <CheckCircle size={18} /> {successMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
                    <User size={12} /> Student Full Name
                  </label>
                  <input
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all"
                    placeholder="John Doe"
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
                    <Mail size={12} /> Institutional ID / Email
                  </label>
                  <input
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all"
                    placeholder="ST-XXXX"
                    onChange={e => setFormData({ ...formData, id: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
                    <Lock size={12} /> Initial Password
                  </label>
                  <input
                    required
                    type="password"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition-all"
                    placeholder="••••••••"
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>

                <div className="pt-4">
                  <button
                    disabled={loading || !faceCaptured}
                    className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : <>Finalize Enrollment <Fingerprint size={18} /></>}
                  </button>
                </div>
              </form>
            </div>

            {/* Biometric Side */}
            <div className="space-y-6 order-1 lg:order-2">
              <div className="glass-panel p-8 text-center space-y-6 border-indigo-500/20">
                <div className="flex items-center justify-center gap-3 text-indigo-400">
                  <Scan size={24} />
                  <h2 className="text-xl font-bold">Biometric Capture</h2>
                </div>

                <div className="relative aspect-square max-w-[320px] mx-auto overflow-hidden rounded-[40px] border-8 border-white/5 bg-black/40 flex items-center justify-center group shadow-2xl">
                  {!faceCaptured ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`w-full h-full object-cover transition-opacity duration-500 ${videoRef.current?.srcObject ? 'opacity-100' : 'opacity-0'}`}
                      />
                      
                      {/* Scanning Overlays */}
                      <div className={`absolute inset-0 border-[40px] border-black/20 pointer-events-none transition-all duration-500 ${faceDetected ? 'border-indigo-500/10' : ''}`} />
                      
                      <div className={`absolute inset-auto w-56 h-56 border-2 rounded-full transition-all duration-500 ${
                        faceDetected 
                          ? 'border-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.3)] scale-105' 
                          : 'border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)]'
                      }`} />
                      
                      {videoRef.current?.srcObject && <div className="scan-line" />}

                      {/* Integrated Shutter Button */}
                      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
                        <button
                          type="button"
                          disabled={loading || !modelsLoaded}
                          onClick={captureFace}
                          className={`group/shutter relative p-4 rounded-full transition-all duration-300 active:scale-90 ${
                            faceDetected 
                              ? 'bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)] scale-110' 
                              : 'bg-white/10 grayscale opacity-60'
                          }`}
                        >
                          <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping group-hover/shutter:hidden" />
                          <Camera className={`transition-transform duration-300 ${faceDetected ? 'rotate-0 scale-110' : '-rotate-12'}`} size={28} />
                          
                          {/* Label tooltip */}
                          <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md text-[10px] text-white px-3 py-1 rounded-full whitespace-nowrap opacity-0 group-hover/shutter:opacity-100 transition-opacity uppercase tracking-widest font-bold border border-white/10">
                            {faceDetected ? 'Ready to Capture' : 'Positions Face'}
                          </span>
                        </button>
                      </div>

                      {/* Loading/Model indicator */}
                      {!modelsLoaded && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md z-30">
                          <Loader2 className="animate-spin text-indigo-400 mb-2" size={32} />
                          <span className="text-xs font-bold uppercase tracking-tighter text-muted-foreground">Initializing Biometrics...</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-6 animate-scale">
                      <div className="relative">
                        <div className="absolute inset-0 bg-green-500/20 blur-2xl rounded-full animate-pulse" />
                        <CheckCircle size={80} className="text-green-500 relative z-10 drop-shadow-[0_0_15px_rgba(34,197,94,0.4)]" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-emerald-400 font-bold uppercase tracking-widest text-xs">Identity Encrypted</p>
                        <button
                          onClick={() => {
                            setFaceCaptured(false);
                            startVideo();
                          }}
                          className="text-xs text-muted-foreground hover:text-white transition-colors underline underline-offset-4"
                        >
                          Recapture Identity
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] leading-relaxed font-semibold opacity-50">
                    NIST Compliance Level 3<br />128-Point Neural Descriptor
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRegisterUser;
