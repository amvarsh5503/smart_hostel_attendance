import { ShieldCheck, Target, Heart, Users } from 'lucide-react';

const About = () => {
  return (
    <div className="pt-32 min-h-screen pb-20">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto space-y-16">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight underline decoration-indigo-500/30 underline-offset-8">
              About <span className="text-gradient-purple">Smart Hostel</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              We are on a mission to bring absolute transparency and cryptographic security 
              to student housing and attendance management.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-panel p-8 space-y-4 border-indigo-500/20">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
                <Target size={24} />
              </div>
              <h3 className="text-xl font-bold">Our Mission</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                To eliminate proxy attendance and manual errors through seamless biometric 
                and geographic verification, ensuring that every student is exactly where 
                they need to be, when they need to be.
              </p>
            </div>

            <div className="glass-panel p-8 space-y-4 border-cyan-500/20">
              <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400">
                <ShieldCheck size={24} />
              </div>
              <h3 className="text-xl font-bold">Our Vision</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Building a future where smart campuses run on decentralized trust, 
                where technology serves as a silent guardian of safety and integrity 
                in educational environments.
              </p>
            </div>
          </div>

          <div className="space-y-12">
            <h2 className="text-3xl font-bold text-center">The Core Pillars</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-6 p-6 rounded-2xl hover:bg-white/2 transition-colors">
                <div className="p-3 bg-white/5 rounded-xl text-indigo-400 border border-white/10 shrink-0">
                  <Users size={24} />
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Student-Centric Design</h4>
                  <p className="text-muted-foreground text-sm">
                    We've built Smart Hostel to be low-friction for students. A simple 2-second scan 
                    on their own device is all it takes to maintain compliance.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 p-6 rounded-2xl hover:bg-white/2 transition-colors">
                <div className="p-3 bg-white/5 rounded-xl text-cyan-400 border border-white/10 shrink-0">
                  <Heart size={24} />
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Privacy First</h4>
                  <p className="text-muted-foreground text-sm">
                    We never store raw images of users. Our system utilizes one-way mathematical 
                    hashing to store face descriptors, ensuring data can never be reconstructed.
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

export default About;
