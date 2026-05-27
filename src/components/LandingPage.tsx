import { motion } from 'motion/react';
import { Zap, Sparkles, Code2, Layout, Rocket, Globe, Shield, Cpu, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  const features = [
    {
      icon: <Sparkles className="h-6 w-6 text-indigo-400" />,
      title: "AI-Powered Generation",
      description: "Describe your app in plain English and watch our AI build it for you in seconds."
    },
    {
      icon: <Code2 className="h-6 w-6 text-purple-400" />,
      title: "Full Code Control",
      description: "Tweak every detail with our built-in Monaco editor. Real-time syntax highlighting and more."
    },
    {
      icon: <Layout className="h-6 w-6 text-pink-400" />,
      title: "Live Preview",
      description: "See your changes instantly with our high-performance live preview engine."
    },
    {
      icon: <Rocket className="h-6 w-6 text-orange-400" />,
      title: "One-Click Publishing",
      description: "Deploy your application to a live URL with a single click. Share it with the world."
    },
    {
      icon: <Globe className="h-6 w-6 text-blue-400" />,
      title: "Responsive by Design",
      description: "Test your app on mobile, tablet, and desktop views directly in the editor."
    },
    {
      icon: <Shield className="h-6 w-6 text-green-400" />,
      title: "Secure & Persistent",
      description: "Your projects are safely stored in the cloud with enterprise-grade security rules."
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0A] text-slate-900 dark:text-white selection:bg-indigo-500/30 transition-colors duration-300">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b border-slate-200 dark:border-white/5 bg-white/80 dark:bg-[#0A0A0A]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Aura</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/auth" className="text-sm font-medium text-slate-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-white transition-colors">
              Sign In
            </Link>
            <Link 
              to="/auth" 
              className="rounded-full bg-slate-900 dark:bg-white px-5 py-2 text-sm font-semibold text-white dark:text-black hover:bg-slate-800 dark:hover:bg-gray-200 transition-all shadow-lg shadow-black/10 dark:shadow-none"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-400 mb-6">
              The Future of Web Development
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-500 dark:from-white dark:to-gray-400 bg-clip-text text-transparent px-4">
              Build full-stack apps <br className="hidden sm:block" /> with AI in seconds.
            </h1>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600 dark:text-gray-400 mb-10 px-6">
              Stop writing boilerplate. Start building products. Aura combines the power of AI with a professional code editor to help you ship faster than ever.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/auth" 
                className="group flex items-center gap-2 rounded-full bg-indigo-600 px-8 py-4 text-lg font-semibold text-white hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20"
              >
                Start Building Free
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a 
                href="#features" 
                className="rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-8 py-4 text-lg font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
              >
                View Features
              </a>
            </div>
          </motion.div>

          {/* Mockup Preview */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-20 relative mx-auto max-w-5xl group"
          >
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0D0D] p-3 shadow-2xl shadow-indigo-500/10 transition-colors">
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0D0D0D] flex flex-col sm:flex-row h-[400px] sm:h-[500px]">
                {/* Editor Side */}
                <div className="w-full sm:w-[45%] border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-white/5 bg-slate-900 dark:bg-[#080808] p-4 font-mono text-[10px] sm:text-xs overflow-hidden">
                  <div className="flex items-center gap-2 mb-4 opacity-40">
                    <div className="h-2 w-2 rounded-full bg-red-500" />
                    <div className="h-2 w-2 rounded-full bg-yellow-500" />
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="ml-2 text-[10px] text-white">App.tsx</span>
                  </div>
                  <div className="space-y-1 text-gray-400">
                    <p><span className="text-purple-400">function</span> <span className="text-yellow-400">App</span>() {'{'}</p>
                    <p className="pl-4"><span className="text-purple-400">return</span> (</p>
                    <p className="pl-8 text-indigo-400">{'<div className="min-h-screen bg-slate-50"> '}</p>
                    <p className="pl-12 text-indigo-400">{'<header className="p-6"> '}</p>
                    <p className="pl-16 text-indigo-400">{'<h1 className="text-4xl font-bold"> '}</p>
                    <p className="pl-20 text-white">AI Generated Reality</p>
                    <p className="pl-16 text-indigo-400">{'</h1> '}</p>
                    <p className="pl-12 text-indigo-400">{'</header> '}</p>
                    <p className="pl-8 text-indigo-400">{'</div> '}</p>
                    <p className="pl-4">);</p>
                    <p>{'}'}</p>
                    <div className="pt-4 animate-pulse">
                      <div className="h-3 w-[80%] bg-white/5 rounded" />
                      <div className="h-3 w-[60%] bg-white/5 rounded mt-2" />
                      <div className="h-3 w-[70%] bg-white/5 rounded mt-2" />
                    </div>
                  </div>
                </div>
                {/* Preview Side */}
                <div className="flex-1 bg-white relative overflow-hidden flex flex-col">
                  <div className="h-8 border-b bg-slate-50 flex items-center px-4 gap-2">
                    <div className="h-2.5 w-2.5 bg-slate-200 rounded-full" />
                    <div className="h-3 w-48 bg-slate-100 rounded-full" />
                  </div>
                  <div className="flex-1 p-8">
                    <div className="h-10 w-48 bg-indigo-600 rounded-lg mb-4 shadow-lg shadow-indigo-600/20" />
                    <div className="h-4 w-full bg-slate-100 rounded mb-2" />
                    <div className="h-4 w-5/6 bg-slate-100 rounded mb-8" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-32 bg-slate-50 border border-slate-100 rounded-xl" />
                      <div className="h-32 bg-slate-50 border border-slate-100 rounded-xl" />
                    </div>
                  </div>
                  {/* AI Floating Card */}
                  <motion.div 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-6 right-6 p-4 rounded-xl bg-white dark:bg-[#0D0D0D] border border-slate-200 dark:border-white/10 shadow-2xl flex items-center gap-3 transition-colors"
                  >
                    <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 dark:text-gray-500 uppercase font-bold tracking-wider">Aura AI</div>
                      <div className="text-xs text-slate-900 dark:text-white">Updating styling...</div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 h-24 w-24 bg-indigo-500/20 blur-2xl rounded-full" />
            <div className="absolute -bottom-6 -left-6 h-24 w-24 bg-purple-500/20 blur-2xl rounded-full" />
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 border-t border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-transparent transition-colors">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 dark:text-white transition-colors">Everything you need to ship.</h2>
            <p className="text-slate-600 dark:text-gray-400 transition-colors">A complete suite of tools designed for speed and precision.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="p-8 rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#0D0D0D] hover:border-indigo-500/30 transition-all shadow-sm dark:shadow-none"
              >
                <div className="mb-4 inline-block p-3 rounded-xl bg-slate-100 dark:bg-white/5 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-slate-900 dark:text-white transition-colors">{feature.title}</h3>
                <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed transition-colors">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
              <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">Ready to build your next big thing?</h2>
              <p className="text-indigo-100 mb-10 max-w-xl mx-auto text-sm sm:text-base">
                Join thousands of developers who are building the future with Aura. No credit card required.
              </p>
              <Link 
                to="/auth" 
                className="inline-flex items-center gap-2 rounded-full bg-white px-10 py-4 text-lg font-bold text-indigo-600 hover:bg-gray-100 transition-all shadow-xl"
              >
                Get Started Now
                <Zap className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-[#0A0A0A] transition-colors">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-indigo-500" />
            <span className="font-bold text-slate-900 dark:text-white transition-colors">Aura</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-sm text-slate-500 dark:text-gray-500 transition-colors">
            <Link to="/privacy" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-white transition-colors">About Us</Link>
            <Link to="/features" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Features</Link>
            <Link to="/docs" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Docs</Link>
          </div>
          <p className="text-sm text-slate-400 dark:text-gray-600 transition-colors">
            © 2026 Aura. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
