import PageLayout from './PageLayout';
import { Zap, Sparkles, Code2, Layout, Rocket, Globe, Shield, Cpu, Layers } from 'lucide-react';
import { motion } from 'motion/react';

export default function Features() {
  const features = [
    {
      icon: <Sparkles className="h-8 w-8 text-indigo-400" />,
      title: "AI-Powered Generation",
      description: "Describe your app in plain English and watch our AI build it for you in seconds. Our engine understands complex logic and UI patterns."
    },
    {
      icon: <Code2 className="h-8 w-8 text-purple-400" />,
      title: "Full Code Control",
      description: "Tweak every detail with our built-in Monaco editor. Real-time syntax highlighting, autocompletion, and multi-file support."
    },
    {
      icon: <Layout className="h-8 w-8 text-pink-400" />,
      title: "Live Preview Engine",
      description: "See your changes instantly with our high-performance live preview engine. No more waiting for builds to finish."
    },
    {
      icon: <Rocket className="h-8 w-8 text-orange-400" />,
      title: "One-Click Publishing",
      description: "Deploy your application to a live URL with a single click. Share it with the world instantly with built-in hosting."
    },
    {
      icon: <Globe className="h-8 w-8 text-blue-400" />,
      title: "Responsive by Design",
      description: "Test your app on mobile, tablet, and desktop views directly in the editor. Ensure a perfect experience on any device."
    },
    {
      icon: <Shield className="h-8 w-8 text-green-400" />,
      title: "Secure & Persistent",
      description: "Your projects are safely stored in the cloud with enterprise-grade security rules. Automatic backups and versioning."
    },
    {
      icon: <Cpu className="h-8 w-8 text-red-400" />,
      title: "Vibe Mode",
      description: "Activate Vibe Mode for a high-energy, AI-enhanced coding experience. Real-time metrics and creative suggestions."
    },
    {
      icon: <Layers className="h-8 w-8 text-cyan-400" />,
      title: "Component Library",
      description: "Access a library of pre-built, high-quality components that you can easily drop into your projects."
    },
    {
      icon: <Zap className="h-8 w-8 text-yellow-400" />,
      title: "Real-Time Collaboration",
      description: "Invite your team to collaborate on projects in real-time. Share links and work together seamlessly."
    }
  ];

  return (
    <PageLayout 
      title="Features" 
      subtitle="A complete suite of tools designed to help you build faster and better."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="p-8 rounded-2xl border border-white/5 bg-[#0D0D0D] hover:border-indigo-500/30 transition-all group"
          >
            <div className="mb-6 inline-block p-4 rounded-2xl bg-white/5 group-hover:bg-indigo-500/10 transition-colors">
              {feature.icon}
            </div>
            <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="p-12 rounded-3xl bg-[#161616] border border-white/5 text-center">
        <h2 className="text-3xl font-bold mb-6">Experience the future of development.</h2>
        <p className="text-gray-400 max-w-xl mx-auto mb-10">
          Aura is more than just a code editor. It's a complete ecosystem designed to empower developers to build their best work.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button className="rounded-full bg-indigo-600 px-8 py-3 text-sm font-bold text-white hover:bg-indigo-500 transition-all">
            Start Building Free
          </button>
          <button className="rounded-full border border-white/10 bg-white/5 px-8 py-3 text-sm font-bold text-white hover:bg-white/10 transition-all">
            Schedule a Demo
          </button>
        </div>
      </div>
    </PageLayout>
  );
}
