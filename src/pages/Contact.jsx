import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';

const Contact = () => {
  return (
    <div className="pt-32 min-h-screen pb-20">
      <div className="container mx-auto px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">
              Get in <span className="text-gradient-purple">Touch</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Our integration engineers are standing by to help you deploy 
              biometric security in your institution.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              <div className="glass-panel p-8 space-y-6 border-indigo-500/10">
                <h3 className="text-xl font-bold flex items-center gap-3">
                  <MessageSquare className="text-indigo-400" size={24} /> Contact Details
                </h3>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/5 rounded-xl text-indigo-400 border border-white/10 shrink-0">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Email Support</p>
                      <p className="text-sm text-muted-foreground">support@aegissync.io</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/5 rounded-xl text-cyan-400 border border-white/10 shrink-0">
                      <Phone size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Priority Hotline</p>
                      <p className="text-sm text-muted-foreground">+1 (555) 902-3491</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/5 rounded-xl text-violet-400 border border-white/10 shrink-0">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Global Headquarters</p>
                      <p className="text-sm text-muted-foreground">1400 Innovation Way, Suite 200<br/>San Jose, CA 95134</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel p-8 border-cyan-500/10 bg-gradient-to-br from-cyan-500/5 to-transparent">
                 <p className="text-sm italic text-muted-foreground">
                   "Smart Hostel response times averaged &lt;15 minutes during our campus deployment."
                 </p>
                 <p className="text-xs font-bold mt-4">— Stanford Student Housing Board</p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2 glass-panel p-10 space-y-8">
               <h3 className="text-2xl font-bold">Send a Message</h3>
               <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Your Name</label>
                      <input className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-indigo-500 transition-all" placeholder="Jane Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Email Address</label>
                      <input className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-indigo-500 transition-all" placeholder="jane@university.edu" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Inquiry Subject</label>
                    <select className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-indigo-500 transition-all appearance-none cursor-pointer">
                       <option className="bg-slate-900">General Inquiry</option>
                       <option className="bg-slate-900">Technical Support</option>
                       <option className="bg-slate-900">Partnership Request</option>
                       <option className="bg-slate-900">Institutional Licensing</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Detailed Message</label>
                    <textarea rows={6} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-indigo-500 transition-all resize-none" placeholder="Tell us about your institution's specific needs..." />
                  </div>

                  <button className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/20 transition-all active:scale-95 translate-y-0 hover:-translate-y-1">
                    Send Inquiry <Send size={18} />
                  </button>
               </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
