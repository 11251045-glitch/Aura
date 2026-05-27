import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './firebase';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import EditorView from './components/EditorView';
import PublishedPage from './components/PublishedPage';
import Auth from './components/Auth';
import Docs from './components/Docs';
import Terms from './components/Terms';
import Privacy from './components/Privacy';
import About from './components/About';
import Features from './components/Features';
import NotFound from './components/NotFound';
import Onboarding from './components/Onboarding';
import { useState, useEffect } from 'react';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (user) {
      const onboarded = localStorage.getItem(`onboarded_${user.uid}`);
      if (!onboarded) {
        setShowOnboarding(true);
      }
    }
  }, [user]);

  const handleOnboardingComplete = () => {
    if (user) {
      localStorage.setItem(`onboarded_${user.uid}`, 'true');
      setShowOnboarding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0A0A0A]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <RotateCcw className="h-8 w-8 text-indigo-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {showOnboarding && <Onboarding onComplete={handleOnboardingComplete} />}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
        <Route path="/published/:projectId" element={<PublishedPage />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard /> : <Navigate to="/auth" />} 
        />
        <Route 
          path="/editor" 
          element={user ? <EditorView /> : <Navigate to="/auth" />} 
        />
        <Route 
          path="/editor/:projectId" 
          element={user ? <EditorView /> : <Navigate to="/auth" />} 
        />

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
