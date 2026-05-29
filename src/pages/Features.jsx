import { 
  ScanFace, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  Smartphone, 
  Database,
  BarChart3,
  Globe
} from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: <ScanFace />,
      title: "Biometric Verification",
      desc: "Neural-engine based facial recognition with 128-bit descriptors to prevent proxy attendance.",
      color: "indigo"
    },
    {
      icon: <MapPin />,
      title: "Geofence Enforcement",
      desc: "Precise GPS boundary checks ensuring students are within the defined hostel premises.",
      color: "cyan"
    },
    {
      icon: <ShieldCheck />,
      title: "Zero-Trust Security",
      desc: "Identity extraction happens on-device with numeric embeddings for maximum privacy.",
      color: "violet"
    },
    {
      icon: <Clock />,
      title: "Real-time Sync",
      desc: "Attendance events appear on the admin dashboard instantly via persistent cloud nodes.",
      color: "blue"
    },
    {
      icon: <Smartphone />,
      title: "Mobile Friendly",
      desc: "Optimized for all viewports, allowing students to check-in using their own smartphones.",
      color: "emerald"
    },
    {
      icon: <Database />,
      title: "Persistent Storage",
      desc: "Every record is securely stored in a distributed MongoDB cluster for 100% data integrity.",
      color: "rose"
    },
    {
      icon: <BarChart3 />,
      title: "Health Analytics",
      desc: "Admins view success rates and failure patterns through real-time dynamic reporting.",
      color: "amber"
    },
    {
      icon: <Globe />,
      title: "Global Scalability",
      desc: "Engineered to handle thousands of concurrent check-ins across multiple institutions.",
      color: "sky"
    }
  ];

  return (
    <div className="pt-32 min-h-screen pb-20">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto space-y-16">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">
               System <span className="text-gradient-cyan">Capabilities</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Smart Hostel combines three layers of verification to ensure absolute presence accuracy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <div key={i} className="glass-panel p-8 space-y-4 group hover:-translate-y-2 transition-all">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-${f.color}-500/10 text-${f.color}-400 group-hover:bg-${f.color}-500/20`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="glass-panel p-12 bg-gradient-to-br from-cyan-500/10 to-transparent border-cyan-500/20 text-center space-y-6">
             <h2 className="text-3xl font-bold">Ready to see it in action?</h2>
             <p className="text-muted-foreground max-w-xl mx-auto">
               Our system is ready to be deployed in your institution within minutes. 
               Experience the power of biometric attendance today.
             </p>
             <button className="px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-95 translate-y-0 hover:-translate-y-1">
               Contact Our Integration Team
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;
