import PageLayout from './PageLayout';
import { Zap, Users, Globe, Rocket, Sparkles, Heart } from 'lucide-react';

export default function About() {
  const values = [
    {
      icon: <Users className="h-6 w-6 text-indigo-400" />,
      title: "Community First",
      description: "We build for developers, by developers. Our community is the heart of everything we do."
    },
    {
      icon: <Globe className="h-6 w-6 text-purple-400" />,
      title: "Global Accessibility",
      description: "We believe that the power to build should be accessible to everyone, everywhere."
    },
    {
      icon: <Heart className="h-6 w-6 text-pink-400" />,
      title: "Passion for Craft",
      description: "We are obsessed with the details and the 'vibe' of the development experience."
    }
  ];

  return (
    <PageLayout 
      title="About Us" 
      subtitle="We are on a mission to democratize software development through the power of AI."
    >
      <div className="prose prose-invert max-w-none mb-16">
        <h2 className="text-2xl font-bold mb-6">Our Story</h2>
        <p className="text-gray-400 leading-relaxed mb-6">
          Aura was founded in 2024 with a simple idea: what if you could build a full-stack application as easily as you could describe it? We saw the friction that developers faced—boilerplate code, complex configurations, and the constant context-switching between tools.
        </p>
        <p className="text-gray-400 leading-relaxed mb-6">
          We decided to build a platform that eliminates that friction. By combining a powerful AI engine with a professional-grade development environment, we've created a space where creativity can flourish without being bogged down by technical overhead.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {values.map((value, index) => (
          <div key={index} className="p-8 rounded-2xl border border-white/5 bg-[#0D0D0D] hover:border-indigo-500/30 transition-all">
            <div className="mb-4 inline-block p-3 rounded-xl bg-white/5">
              {value.icon}
            </div>
            <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {value.description}
            </p>
          </div>
        ))}
      </div>

      <div className="p-12 rounded-3xl bg-gradient-to-br from-indigo-600/20 to-purple-700/20 border border-indigo-500/20 text-center">
        <Sparkles className="h-12 w-12 text-indigo-400 mx-auto mb-6" />
        <h2 className="text-3xl font-bold mb-4">Join the Revolution</h2>
        <p className="text-gray-400 max-w-xl mx-auto mb-8">
          We're just getting started. If you're passionate about the future of development, we'd love to have you on board.
        </p>
        <button className="rounded-full bg-white px-8 py-3 text-sm font-bold text-black hover:bg-gray-200 transition-all">
          View Open Positions
        </button>
      </div>
    </PageLayout>
  );
}
