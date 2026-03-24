import PageLayout from './PageLayout';
import { Book, Code2, Rocket, Shield, Zap, Sparkles, Layers, Cpu } from 'lucide-react';

export default function Docs() {
  const sections = [
    {
      icon: <Rocket className="h-6 w-6 text-indigo-400" />,
      title: "Getting Started",
      description: "Learn how to build your first app with Aura in under 5 minutes.",
      links: ["Quickstart Guide", "Core Concepts", "Project Structure"]
    },
    {
      icon: <Code2 className="h-6 w-6 text-purple-400" />,
      title: "AI Prompting",
      description: "Master the art of describing your application to our AI engine.",
      links: ["Prompt Engineering", "Vibe Mode Tips", "Iterative Building"]
    },
    {
      icon: <Layers className="h-6 w-6 text-pink-400" />,
      title: "Frontend & UI",
      description: "Customize your application's look and feel with Tailwind CSS.",
      links: ["Tailwind Integration", "Responsive Design", "Component Library"]
    },
    {
      icon: <Cpu className="h-6 w-6 text-orange-400" />,
      title: "Backend & Data",
      description: "Connect your app to real-time databases and authentication.",
      links: ["Firebase Setup", "Firestore Rules", "Auth Flow"]
    }
  ];

  return (
    <PageLayout 
      title="Documentation" 
      subtitle="Everything you need to build, deploy, and scale your applications with Aura."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        {sections.map((section, index) => (
          <div key={index} className="p-8 rounded-2xl border border-white/5 bg-[#0D0D0D] hover:border-indigo-500/30 transition-all group">
            <div className="mb-4 inline-block p-3 rounded-xl bg-white/5 group-hover:bg-indigo-500/10 transition-colors">
              {section.icon}
            </div>
            <h3 className="text-xl font-semibold mb-3">{section.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              {section.description}
            </p>
            <ul className="space-y-2">
              {section.links.map((link, i) => (
                <li key={i}>
                  <a href="#" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-indigo-500" />
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="prose prose-invert max-w-none">
        <h2 className="text-2xl font-bold mb-6">Introduction to Aura</h2>
        <p className="text-gray-400 leading-relaxed mb-6">
          Aura is a next-generation development platform that combines the power of large language models with a professional-grade development environment. Our goal is to eliminate the friction between an idea and a working product.
        </p>
        <div className="p-6 rounded-xl bg-indigo-500/10 border border-indigo-500/20 mb-8">
          <h4 className="text-indigo-400 font-bold mb-2 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Key Philosophy
          </h4>
          <p className="text-sm text-indigo-100/80 italic">
            "The code is the vibe, and the vibe is the code. We believe development should be as fast as thought."
          </p>
        </div>
        <h3 className="text-xl font-bold mb-4">How it works</h3>
        <ol className="list-decimal list-inside space-y-4 text-gray-400">
          <li><strong className="text-white">Describe:</strong> Use natural language to describe the feature or application you want to build.</li>
          <li><strong className="text-white">Generate:</strong> Our AI engine interprets your request and generates production-ready TypeScript code.</li>
          <li><strong className="text-white">Refine:</strong> Use the built-in Monaco editor to tweak the code or ask the AI for further modifications.</li>
          <li><strong className="text-white">Deploy:</strong> Publish your application to a live URL with a single click.</li>
        </ol>
      </div>
    </PageLayout>
  );
}
