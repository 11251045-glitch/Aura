import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ChevronRight, 
  User, 
  Code2, 
  Layout, 
  Rocket, 
  CheckCircle2,
  Sparkles,
  MousePointer2
} from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState({
    role: '',
    goal: '',
  });

  const steps = [
    {
      title: "Welcome to Aura",
      description: "Let's personalize your experience to help you build faster.",
      icon: <Zap className="h-12 w-12 text-indigo-500" />,
    },
    {
      title: "What is your role?",
      description: "This helps us tailor the AI suggestions to your workflow.",
      options: [
        { id: 'dev', name: 'Software Developer', icon: <Code2 /> },
        { id: 'design', name: 'Product Designer', icon: <Layout /> },
        { id: 'founder', name: 'Founder / Entrepreneur', icon: <Rocket /> },
        { id: 'other', name: 'Explorer', icon: <User /> },
      ],
      field: 'role'
    },
    {
      title: "What are you building?",
      description: "We can prioritize templates and features for your use case.",
      options: [
        { id: 'saas', name: 'SaaS Platform', icon: <Sparkles /> },
        { id: 'shop', name: 'E-commerce', icon: <MousePointer2 /> },
        { id: 'portfolio', name: 'Personal Brand', icon: <User /> },
        { id: 'exp', name: 'Experimental / R&D', icon: <Zap /> },
      ],
      field: 'goal'
    },
    {
      title: "You're all set!",
      description: "Ready to transform your ideas into reality? Let's take a quick look around.",
      icon: <CheckCircle2 className="h-12 w-12 text-green-500" />,
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const selectOption = (field: string, value: string) => {
    setSelections(prev => ({ ...prev, [field]: value }));
    setTimeout(handleNext, 300);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#0D0D0D] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-indigo-500" />
              <span className="font-bold text-sm uppercase tracking-widest text-gray-500">Onboarding</span>
            </div>
            <div className="flex gap-1">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1 w-8 rounded-full transition-all duration-500 ${i <= step ? 'bg-indigo-500' : 'bg-white/10'}`} 
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center"
            >
              {steps[step].icon && (
                <div className="flex justify-center mb-6">
                  {steps[step].icon}
                </div>
              )}

              <h2 className="text-3xl font-bold mb-3">{steps[step].title}</h2>
              <p className="text-gray-400 mb-8 mx-auto max-w-sm">
                {steps[step].description}
              </p>

              {steps[step].options && (
                <div className="grid grid-cols-2 gap-4 text-left">
                  {steps[step].options?.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => selectOption(steps[step].field!, opt.id)}
                      className={`p-6 rounded-2xl border transition-all flex flex-col items-center gap-3 group ${
                        (selections as any)[steps[step].field!] === opt.id 
                          ? 'border-indigo-500 bg-indigo-500/10' 
                          : 'border-white/5 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-indigo-400">
                        {opt.icon}
                      </div>
                      <span className="text-xs font-semibold">{opt.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 0 || step === steps.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="mt-8 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-full font-bold transition-all shadow-xl shadow-indigo-600/20 mx-auto"
                >
                  {step === 0 ? "Let's Go" : "Start the Tour"}
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
