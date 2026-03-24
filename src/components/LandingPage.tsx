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
    <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">Aura</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/auth" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link 
              to="/auth" 
              className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-gray-200 transition-all"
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
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent px-4">
              Build full-stack apps <br className="hidden sm:block" /> with AI in seconds.
            </h1>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-gray-400 mb-10 px-6">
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
                className="rounded-full border border-white/10 bg-white/5 px-8 py-4 text-lg font-semibold text-white hover:bg-white/10 transition-all"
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
            className="mt-20 relative mx-auto max-w-5xl"
          >
            <div className="rounded-2xl border border-white/10 bg-[#0D0D0D] p-2 shadow-2xl">
              <div className="rounded-xl overflow-hidden border border-white/5 aspect-video bg-[#161616] flex items-center justify-center">
                <div className="text-center">
                  <Cpu className="h-16 w-16 text-indigo-500/50 mx-auto mb-4 animate-pulse" />
                  <p className="text-gray-500 font-mono text-sm">AI Engine Initializing...</p>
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
      <section id="features" className="py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to ship.</h2>
            <p className="text-gray-400">A complete suite of tools designed for speed and precision.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="p-8 rounded-2xl border border-white/5 bg-[#0D0D0D] hover:border-indigo-500/30 transition-all"
              >
                <div className="mb-4 inline-block p-3 rounded-xl bg-white/5">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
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
      <footer className="py-12 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-indigo-500" />
            <span className="font-bold">Aura</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-sm text-gray-500">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
            <Link to="/features" className="hover:text-white transition-colors">Features</Link>
            <Link to="/docs" className="hover:text-white transition-colors">Docs</Link>
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
          </div>
          <p className="text-sm text-gray-600">
            © 2026 Aura. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
