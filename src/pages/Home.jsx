import { 
  ShieldCheck, 
  MapPin, 
  ScanFace, 
  Clock, 
  ChevronRight, 
  Zap,
  Globe,
  Lock
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="pt-24 min-h-screen relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[100px] rounded-full" />
      </div>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 lg:py-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in-up">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-cyan-400 text-sm font-semibold tracking-wide">
             <Zap size={14} /> NEW: ADVANCED BIOMETRIC AUTHENTICATION
           </div>
           
           <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-tight">
             Security Reinvented for <br/>
             <span className="text-gradient-purple">Modern Hostels</span>
           </h1>
           
           <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
             The first-ever attendance system combining zero-trust facial recognition 
             and precise geofencing to ensure 100% presence accuracy.
           </p>

           <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link 
                to="/auth" 
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-2xl shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 translate-y-0 hover:-translate-y-1"
              >
                Launch Portal <ChevronRight size={20} />
              </Link>
              <Link 
                to="/features" 
                className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all backdrop-blur-md"
              >
                Explore Features
              </Link>
           </div>
        </div>
      </section>

      {/* Core Tech Grid */}
      <section className="container mx-auto px-6 py-24 border-t border-white/5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="glass-panel p-8 space-y-4 hover:border-indigo-500/30 transition-all group">
              <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                <ScanFace size={28} />
              </div>
              <h3 className="text-xl font-bold">Facial ID Verification</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Hardware-accelerated biometric matching with 128-bit descriptors stored as encrypted numeric embeddings.
              </p>
           </div>

           <div className="glass-panel p-8 space-y-4 hover:border-cyan-500/30 transition-all group">
              <div className="w-14 h-14 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <MapPin size={28} />
              </div>
              <h3 className="text-xl font-bold">Dynamic Geofencing</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Precise GPS boundary enforcement with configurable radius down to a few meters for specific room accuracy.
              </p>
           </div>

           <div className="glass-panel p-8 space-y-4 hover:border-violet-500/30 transition-all group">
              <div className="w-14 h-14 bg-violet-500/10 rounded-2xl flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform">
                <Clock size={28} />
              </div>
              <h3 className="text-xl font-bold">Real-time Logging</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Instant synchronization of verification events to the admin dashboard with failure attempt monitoring.
              </p>
           </div>
        </div>
      </section>

      {/* Stats / Trust Section */}
      <section className="bg-white/2 py-20">
         <div className="container mx-auto px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
               <div className="text-center">
                  <p className="text-4xl font-black text-white mb-2">99.9%</p>
                  <p className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Match Precision</p>
               </div>
               <div className="text-center">
                  <p className="text-4xl font-black text-white mb-2">&lt;2s</p>
                  <p className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Verification Speed</p>
               </div>
               <div className="text-center">
                  <p className="text-4xl font-black text-white mb-2">10k+</p>
                  <p className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Nodes Protected</p>
               </div>
               <div className="text-center">
                  <p className="text-4xl font-black text-white mb-2">24/7</p>
                  <p className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Uptime Reliability</p>
               </div>
            </div>
         </div>
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto px-6 py-32">
         <div className="glass-panel p-12 lg:p-20 relative overflow-hidden flex flex-col items-center text-center space-y-8 bg-gradient-to-br from-indigo-600/20 to-transparent border-indigo-500/20">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <ShieldCheck size={200} />
            </div>
            
            <h2 className="text-4xl font-bold tracking-tight">Ready to Secure Your Institution?</h2>
            <p className="text-muted-foreground max-w-xl">
               Join hundreds of modern hostels using Smart Hostel to eliminate attendance spoofing 
               and automate their daily verification protocols.
            </p>
            
            <Link 
              to="/auth" 
              className="px-10 py-4 bg-white text-black font-black rounded-2xl hover:scale-105 transition-all shadow-2xl active:scale-95"
            >
              Get Started Now
            </Link>

            <div className="flex flex-wrap justify-center gap-8 pt-8 opacity-40 grayscale">
               <div className="flex items-center gap-2 font-bold"><Globe size={18} /> GLOBAL NODE</div>
               <div className="flex items-center gap-2 font-bold"><Lock size={18} /> SSL SECURED</div>
               <div className="flex items-center gap-2 font-bold"><Zap size={18} /> FAST-SYNC</div>
            </div>
         </div>
      </section>
    </div>
  );
};

export default Home;
