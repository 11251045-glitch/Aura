import { motion } from 'motion/react';
import { Home, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="relative mb-8">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="text-[12rem] font-bold text-white/5 select-none"
          >
            404
          </motion.div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Compass className="h-24 w-24 text-indigo-500 animate-pulse" />
          </div>
        </div>
        
        <h1 className="text-4xl font-bold mb-4">Lost in the Aura?</h1>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The page you're looking for has drifted into another dimension. 
          Let's get you back to safety.
        </p>

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-full font-bold transition-all shadow-xl shadow-indigo-600/20 mx-auto"
        >
          <Home className="h-5 w-5" />
          Back to Base
        </button>
      </motion.div>

      {/* Decorative stars */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-1 w-1 bg-white rounded-full"
          initial={{ 
            x: Math.random() * window.innerWidth, 
            y: Math.random() * window.innerHeight,
            opacity: Math.random()
          }}
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 2 + Math.random() * 3, repeat: Infinity }}
        />
      ))}
    </div>
  );
}
