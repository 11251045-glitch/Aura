import { useState, useRef, useEffect, useCallback, Component, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Editor from '@monaco-editor/react';
import debounce from 'lodash.debounce';
import { 
  Send, 
  Plus, 
  History, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Terminal,
  Code2,
  Layout,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  RotateCcw,
  ExternalLink,
  Share2,
  Zap,
  User,
  Bot,
  LogOut,
  Save,
  Rocket,
  ArrowLeft,
  Undo2,
  Redo2,
  Users,
  Copy,
  Check,
  MoreVertical,
  Trash2,
  Edit3,
  AlertCircle,
  Play,
  Settings,
  X,
  Bug,
  Cpu,
  Layers,
  Download
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GoogleGenAI } from "@google/genai";
import { cn } from '../lib/utils';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  doc, 
  updateDoc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

// Error Boundary for Preview
class ErrorBoundary extends Component<{ children: ReactNode, onReset: () => void }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: ReactNode, onReset: () => void }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Preview Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-8 bg-[#0D0D0D] text-white text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">Something went wrong in the preview</h2>
          <p className="text-gray-400 mb-6 max-w-md">{this.state.error?.message || "An unexpected error occurred while rendering the app."}</p>
          <button 
            onClick={() => {
              this.setState({ hasError: false, error: null });
              this.props.onReset();
            }}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-colors"
          >
            Reset Preview
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Project {
  id: string;
  name: string;
  lastModified: Date;
  generatedCode?: string;
}

export default function EditorView() {
  const [user, loading] = useAuthState(auth);
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId: urlProjectId } = useParams();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  
  // Handle initial prompt from templates
  useEffect(() => {
    const state = location.state as { initialPrompt?: string };
    if (state?.initialPrompt && !urlProjectId && messages.length === 0) {
      setInput(state.initialPrompt);
      // Optional: Clear state to prevent re-triggering on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location, urlProjectId, messages]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isBuilding, setIsBuilding] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isHistoryAction, setIsHistoryAction] = useState(false);
  const [isVibeMode, setIsVibeMode] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<{type: 'info' | 'error' | 'success', message: string, timestamp: Date}[]>([]);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  const [versions, setVersions] = useState<{id: string, code: string, timestamp: Date}[]>([]);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'chat' | 'history' | 'collaborators' | 'vibe'>('chat');
  const [streamingMessage, setStreamingMessage] = useState<string | null>(null);
  
  const [generatedCode, setGeneratedCode] = useState<string>(`function App() {
  return (
    <div className="p-8 bg-white min-h-screen">
      <h1 className="text-3xl font-bold text-indigo-600">Hello Lovable Clone</h1>
      <p className="mt-4 text-gray-600">Start building your application with AI.</p>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 border rounded-xl hover:shadow-lg transition-shadow">
          <h2 className="font-semibold">Interactive Code</h2>
          <p className="text-sm text-gray-500">Edit the code on the left and see it update here instantly.</p>
        </div>
        <div className="p-6 border rounded-xl hover:shadow-lg transition-shadow">
          <h2 className="font-semibold">Auto-save</h2>
          <p className="text-sm text-gray-500">Your progress is automatically saved to the cloud.</p>
        </div>
      </div>
    </div>
  );
}`);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Undo/Redo logic
  const addToHistory = useCallback((code: string) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      if (newHistory[newHistory.length - 1] === code) return prev;
      const updatedHistory = [...newHistory, code].slice(-50);
      setHistoryIndex(updatedHistory.length - 1);
      return updatedHistory;
    });
  }, [historyIndex]);

  const debouncedAddToHistory = useCallback(
    debounce((code: string) => {
      addToHistory(code);
    }, 1000),
    [addToHistory]
  );

  const handleUndo = () => {
    if (historyIndex > 0) {
      setIsHistoryAction(true);
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setGeneratedCode(history[newIndex]);
      setTimeout(() => setIsHistoryAction(false), 100);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setIsHistoryAction(true);
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setGeneratedCode(history[newIndex]);
      setTimeout(() => setIsHistoryAction(false), 100);
    }
  };

  // Auto-save logic
  const debouncedSave = useCallback(
    debounce(async (projectId: string, code: string) => {
      setIsSaving(true);
      try {
        await updateDoc(doc(db, 'projects', projectId), {
          generatedCode: code,
          lastModified: serverTimestamp()
        });
        
        // Save version snapshot occasionally or on major changes
        // For now, let's just save one every few minutes or manually
      } catch (err) {
        console.error("Auto-save failed:", err);
        handleFirestoreError(err, OperationType.UPDATE, `projects/${projectId}`);
      } finally {
        setIsSaving(false);
      }
    }, 1000),
    []
  );

  const saveVersion = async (code: string) => {
    if (!currentProject) return;
    try {
      await addDoc(collection(db, 'projects', currentProject.id, 'versions'), {
        code,
        timestamp: serverTimestamp()
      });
    } catch (err) {
      console.error("Failed to save version:", err);
    }
  };

  useEffect(() => {
    if (currentProject && generatedCode) {
      debouncedSave(currentProject.id, generatedCode);
    }
  }, [generatedCode, currentProject, debouncedSave]);

  useEffect(() => {
    if (generatedCode && historyIndex === -1) {
      setHistory([generatedCode]);
      setHistoryIndex(0);
    }
  }, [generatedCode]);

  // Load project from URL
  useEffect(() => {
    if (!user || !urlProjectId) return;

    const fetchProject = async () => {
      try {
        const docRef = doc(db, 'projects', urlProjectId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          const project = {
            id: docSnap.id,
            ...data,
            lastModified: data.lastModified?.toDate() || new Date()
          } as Project;
          setCurrentProject(project);
          setProjectName(project.name);
          if (data.generatedCode) {
            setGeneratedCode(data.generatedCode);
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `projects/${urlProjectId}`);
      }
    };

    fetchProject();
  }, [user, urlProjectId]);

  // Fetch Versions
  useEffect(() => {
    if (!user || !currentProject) return;

    const q = query(
      collection(db, 'projects', currentProject.id, 'versions'),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const versionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date()
      })) as any[];
      setVersions(versionsData);
    }, (error) => {
      console.error("Versions listener failed:", error);
    });

    return () => unsubscribe();
  }, [user, currentProject]);

  // Fetch Projects for sidebar
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', user.uid),
      orderBy('lastModified', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        lastModified: doc.data().lastModified?.toDate() || new Date()
      })) as Project[];
      setProjects(projectsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'projects');
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch Messages for current project
  useEffect(() => {
    if (!user || !currentProject) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: "Hi! I'm your AI developer. What would you like to build today?",
        timestamp: new Date()
      }]);
      return;
    }

    const q = query(
      collection(db, 'projects', currentProject.id, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date()
      })) as Message[];
      
      if (messagesData.length > 0) {
        setMessages(messagesData);
      } else {
        setMessages([{
          id: '1',
          role: 'assistant',
          content: "Hi! I'm your AI developer. What would you like to build today?",
          timestamp: new Date()
        }]);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `projects/${currentProject.id}/messages`);
    });

    return () => unsubscribe();
  }, [user, currentProject]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isBuilding || !user) return;

    let projectId = currentProject?.id;

    // Create project if it doesn't exist
    if (!projectId) {
      try {
        const projectRef = doc(collection(db, 'projects'));
        projectId = projectRef.id;
        await setDoc(projectRef, {
          id: projectId,
          ownerId: user.uid,
          name: input.slice(0, 30) + '...',
          lastModified: serverTimestamp(),
          createdAt: serverTimestamp(),
          previewUrl: '',
          generatedCode: generatedCode
        });
        setCurrentProject({
          id: projectId,
          name: input.slice(0, 30) + '...',
          lastModified: new Date()
        });
        navigate(`/editor/${projectId}`, { replace: true });
      } catch (err) {
        console.error("Failed to create project:", err);
        handleFirestoreError(err, OperationType.WRITE, 'projects');
        return;
      }
    }

    try {
      const messageRef = doc(collection(db, 'projects', projectId, 'messages'));
      const userMessage = {
        id: messageRef.id,
        role: 'user' as const,
        content: input,
        timestamp: serverTimestamp(),
        projectId: projectId
      };

      await setDoc(messageRef, userMessage);
      
      setInput('');
      setIsBuilding(true);
      setStreamingMessage('');

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContentStream({
        model: "gemini-3-flash-preview",
        contents: [
          { 
            role: 'user', 
            parts: [{ 
              text: `The user wants to build: ${input}. 
              Act as an expert "Vibe Coder". Your goal is to create a highly polished, modern, and interactive web application.
              
              Context:
              - Current Project: ${currentProject?.name || 'Untitled'}
              - Current Code: ${generatedCode}
              - Vibe Mode: ${isVibeMode ? 'ACTIVE (Use bold colors, animations, and modern UI patterns)' : 'Standard'}
              - Recent Logs: ${JSON.stringify(terminalLogs.slice(-5))}
              
              Instructions:
              1. Explain your architectural decisions briefly.
              2. Provide the complete React component code.
              3. Use Tailwind CSS for styling.
              4. Use Lucide icons where appropriate.
              5. Ensure the code is self-contained within the 'App' component.
              6. If there are errors in the logs, prioritize fixing them.
              
              Format:
              - Explanation in Markdown.
              - Code block starting with 'function App() {' and ending with '}'.` 
            }] 
          }
        ],
        config: {
          systemInstruction: "You are a world-class AI developer and Vibe Coder. You specialize in creating stunning, functional React applications with Tailwind CSS. You are concise but provide high-quality, production-ready code. Always wrap your React component in a function named 'App'. Do not include imports or exports in the code block."
        }
      });

      let fullContent = '';
      for await (const chunk of response) {
        fullContent += chunk.text;
        setStreamingMessage(fullContent);
      }

      const assistantMessageRef = doc(collection(db, 'projects', projectId, 'messages'));
      const assistantMessage = {
        id: assistantMessageRef.id,
        role: 'assistant' as const,
        content: fullContent || "I've updated the app based on your request.",
        timestamp: serverTimestamp(),
        projectId: projectId
      };

      await setDoc(assistantMessageRef, assistantMessage);
      setStreamingMessage(null);
      
      // Extract code if present (simple regex for demo)
      const codeMatch = fullContent.match(/function App\(\) \{[\s\S]*\}/);
      if (codeMatch) {
        const newCode = codeMatch[0];
        setGeneratedCode(newCode);
        addToHistory(newCode);
        saveVersion(newCode);
        await updateDoc(doc(db, 'projects', projectId), {
          generatedCode: newCode,
          lastModified: serverTimestamp()
        });
      }
    } catch (error) {
      console.error("Error in message flow:", error);
      handleFirestoreError(error, OperationType.WRITE, `projects/${projectId}`);
      setStreamingMessage(null);
    } finally {
      setIsBuilding(false);
    }
  };

  const generateSrcDoc = (code: string) => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <script src="https://cdn.tailwindcss.com"></script>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet">
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              font-family: 'Inter', sans-serif;
              overflow-x: hidden;
            }
            ${isVibeMode ? `
              ::-webkit-scrollbar { width: 8px; }
              ::-webkit-scrollbar-track { background: #0D0D0D; }
              ::-webkit-scrollbar-thumb { background: #4F46E5; border-radius: 4px; }
              ::-webkit-scrollbar-thumb:hover { background: #6366F1; }
            ` : ''}
          </style>
        </head>
        <body>
          <div id="root"></div>
          <script type="text/babel">
            const { useState, useEffect, useRef, useMemo, useCallback } = React;
            
            // Error reporting to parent
            window.onerror = function(message, source, lineno, colno, error) {
              window.parent.postMessage({
                type: 'PREVIEW_ERROR',
                payload: { message, lineno, colno }
              }, '*');
              return false;
            };

            console.error = (function(oldError) {
              return function(message) {
                window.parent.postMessage({
                  type: 'PREVIEW_ERROR',
                  payload: { message: typeof message === 'object' ? JSON.stringify(message) : message }
                }, '*');
                oldError.apply(console, arguments);
              };
            })(console.error);

            ${code}
            
            try {
              const root = ReactDOM.createRoot(document.getElementById('root'));
              root.render(<App />);
            } catch (err) {
              window.parent.postMessage({
                type: 'PREVIEW_ERROR',
                payload: { message: err.message }
              }, '*');
            }
          </script>
          <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
          <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
        </body>
      </html>
    `;
  };

  // Listen for errors from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PREVIEW_ERROR') {
        setTerminalLogs(prev => [...prev, {
          type: 'error' as const,
          message: event.data.payload.message,
          timestamp: new Date()
        }].slice(-100));
        if (!isTerminalOpen) setIsTerminalOpen(true);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isTerminalOpen]);

  const handleDebugTest = async () => {
    if (!generatedCode) return;
    setIsBuilding(true);
    setTerminalLogs(prev => [...prev, { type: 'info', message: 'Starting integration tests...', timestamp: new Date() }]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { 
            role: 'user', 
            parts: [{ 
              text: `Perform a comprehensive "Integration Test" and "Security Audit" on the following React code. 
              
              Code:
              ${generatedCode}
              
              Instructions:
              1. Identify any syntax errors or potential runtime bugs.
              2. Check for security vulnerabilities (e.g., XSS, insecure data handling).
              3. Evaluate UI/UX consistency and Tailwind CSS usage.
              4. Suggest specific improvements or fixes.
              5. If everything looks good, provide a "PASS" report.
              
              Format:
              - A JSON object with fields: 'status' (PASS/FAIL/WARNING), 'issues' (array of strings), 'suggestions' (array of strings).` 
            }] 
          }
        ],
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a senior QA engineer and security researcher. You analyze React code for bugs, security holes, and UI/UX best practices. Return your analysis in a structured JSON format."
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      if (result.status === 'PASS') {
        setTerminalLogs(prev => [...prev, { type: 'success', message: 'Integration Tests Passed! No critical issues found.', timestamp: new Date() }]);
      } else {
        setTerminalLogs(prev => [
          ...prev, 
          { type: result.status === 'FAIL' ? 'error' : 'info', message: `Tests ${result.status}: ${result.issues?.join(', ') || 'Minor issues found.'}`, timestamp: new Date() },
          ... (result.suggestions || []).map((s: string) => ({ type: 'info' as const, message: `Suggestion: ${s}`, timestamp: new Date() }))
        ]);
        if (!isTerminalOpen) setIsTerminalOpen(true);
      }
    } catch (error) {
      console.error("Debug Test failed:", error);
      setTerminalLogs(prev => [...prev, { type: 'error', message: 'Integration Test failed to run. Check your connection.', timestamp: new Date() }]);
    } finally {
      setIsBuilding(false);
    }
  };

  const handleUpdateProjectName = async () => {
    if (!currentProject || !projectName.trim()) return;
    try {
      await updateDoc(doc(db, 'projects', currentProject.id), {
        name: projectName
      });
      setCurrentProject(prev => prev ? { ...prev, name: projectName } : null);
      setIsEditingName(false);
    } catch (err) {
      console.error("Failed to update project name:", err);
    }
  };

  const handleDownload = () => {
    if (!generatedCode) return;
    const fullHtml = generateSrcDoc(generatedCode);
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProject?.name || 'my-aura-app'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setTerminalLogs(prev => [...prev, { 
      type: 'success', 
      message: 'App exported successfully as standalone HTML file.', 
      timestamp: new Date() 
    }]);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
    <div className={cn("flex h-screen w-full overflow-hidden bg-[#0A0A0A] font-sans relative", isVibeMode && "vibe-glow")}>
      {isVibeMode && (
        <>
          <div className="vibe-bg-glow top-[-100px] left-[-100px]" />
          <div className="vibe-bg-glow bottom-[-100px] right-[-100px] [animation-delay:2s]" />
        </>
      )}
      {/* --- Sidebar --- */}
      <motion.aside 
        initial={false}
        animate={{ 
          width: isSidebarOpen ? (window.innerWidth < 768 ? '100%' : 360) : 0,
          x: isSidebarOpen ? 0 : -360
        }}
        className={cn(
          "fixed inset-0 z-50 md:relative flex flex-col border-r border-[#1F1F1F] bg-[#0D0D0D] transition-all duration-300",
          !isSidebarOpen && "border-none pointer-events-none"
        )}
      >
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full flex-col p-4"
            >
              {/* Sidebar Header */}
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      if (window.innerWidth < 768) setIsSidebarOpen(false);
                      navigate('/dashboard');
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1F1F1F] hover:bg-[#252525] transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 text-gray-400" />
                  </button>
                  <span className="text-lg font-bold tracking-tight">Aura Editor</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className={cn("rounded-md p-1 hover:bg-[#1F1F1F]", showHistory && "bg-[#1F1F1F] text-indigo-400")}
                  >
                    <History className="h-5 w-5" />
                  </button>
                  <button 
                    onClick={() => {
                      navigate('/editor', { replace: true });
                      setCurrentProject(null);
                      setMessages([{ id: Date.now().toString(), role: 'assistant', content: "New project started! What should we build?", timestamp: new Date() }]);
                      setGeneratedCode(`function App() { return <div className="p-8"><h1>New App</h1></div> }`);
                      setHistory([`function App() { return <div className="p-8"><h1>New App</h1></div> }`]);
                      setHistoryIndex(0);
                    }}
                    className="rounded-md p-1 hover:bg-[#1F1F1F]"
                  >
                    <Plus className="h-5 w-5 text-[#888]" />
                  </button>
                  <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="md:hidden rounded-md p-1 hover:bg-[#1F1F1F]"
                  >
                    <ChevronLeft className="h-5 w-5 text-[#888]" />
                  </button>
                </div>
              </div>

              {/* Sidebar Tabs */}
              {!showHistory && (
                <div className="flex items-center gap-1 mb-4 bg-[#161616] p-1 rounded-lg border border-[#1F1F1F]">
                  <button 
                    onClick={() => setActiveSidebarTab('chat')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-medium rounded-md transition-all",
                      activeSidebarTab === 'chat' ? "bg-[#252525] text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    <Bot className="h-3 w-3" />
                    Chat
                  </button>
                  <button 
                    onClick={() => setActiveSidebarTab('vibe')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-medium rounded-md transition-all",
                      activeSidebarTab === 'vibe' ? "bg-indigo-600/20 text-indigo-400" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    <Zap className="h-3 w-3" />
                    Vibe
                  </button>
                  <button 
                    onClick={() => setActiveSidebarTab('history')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-medium rounded-md transition-all",
                      activeSidebarTab === 'history' ? "bg-[#252525] text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    <History className="h-3 w-3" />
                    History
                  </button>
                  <button 
                    onClick={() => setActiveSidebarTab('collaborators')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-medium rounded-md transition-all",
                      activeSidebarTab === 'collaborators' ? "bg-[#252525] text-white" : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    <Users className="h-3 w-3" />
                    Team
                  </button>
                </div>
              )}

              {/* Chat Messages or History or Collaborators */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
                {showHistory ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#555] mb-4">Recent Projects</h3>
                    {projects.map(project => (
                      <button 
                        key={project.id}
                        onClick={() => {
                          navigate(`/editor/${project.id}`);
                          setShowHistory(false);
                        }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm transition-colors",
                          currentProject?.id === project.id ? "bg-indigo-600/10 text-indigo-400" : "text-[#D1D1D1] hover:bg-[#1F1F1F]"
                        )}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#161616] border border-[#1F1F1F]">
                          <Layout className="h-4 w-4 text-[#888]" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="truncate font-medium">{project.name}</div>
                          <div className="text-[10px] text-[#555]">{project.lastModified.toLocaleDateString()}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : activeSidebarTab === 'vibe' ? (
                  <div className="space-y-6">
                    <div className="p-4 rounded-xl bg-indigo-600/5 border border-indigo-600/10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]">
                          <Zap className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">AI Vibe Mode</h4>
                          <p className="text-[10px] text-gray-400">Enhanced creativity & modern patterns</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-500">Vibe Level</span>
                          <span className="text-indigo-400 font-bold">MAXIMUM</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#1F1F1F] rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: isVibeMode ? '100%' : '30%' }}
                            className="h-full bg-indigo-600"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-1">Vibe Metrics</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Creativity', value: '98%', icon: Sparkles },
                          { label: 'Modernity', value: 'High', icon: Layers },
                          { label: 'Efficiency', value: '94%', icon: Cpu },
                          { label: 'Polish', value: 'Ultra', icon: Rocket },
                        ].map((stat, i) => (
                          <div key={i} className="p-3 rounded-xl bg-[#161616] border border-[#1F1F1F] hover:border-indigo-500/30 transition-colors">
                            <stat.icon className="h-4 w-4 text-indigo-400 mb-2" />
                            <div className="text-[10px] text-gray-500">{stat.label}</div>
                            <div className="text-xs font-bold text-white">{stat.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-dashed border-[#1F1F1F] text-center">
                      <p className="text-[11px] text-gray-500 italic">"The vibe is the code, and the code is the vibe."</p>
                    </div>
                  </div>
                ) : activeSidebarTab === 'history' ? (
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#555]">Version History</h3>
                    {versions.length === 0 ? (
                      <div className="text-center py-8">
                        <History className="h-8 w-8 text-[#1F1F1F] mx-auto mb-2" />
                        <p className="text-xs text-[#555]">No versions saved yet.</p>
                      </div>
                    ) : (
                      versions.map((v) => (
                        <div key={v.id} className="group relative rounded-xl border border-[#1F1F1F] bg-[#161616] p-3 hover:border-indigo-500/30 transition-all">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-medium text-indigo-400">Snapshot</span>
                            <span className="text-[10px] text-[#555]">{v.timestamp.toLocaleString()}</span>
                          </div>
                          <p className="text-[11px] text-[#888] line-clamp-2 mb-3">
                            {v.code.slice(0, 100)}...
                          </p>
                          <button 
                            onClick={() => {
                              setGeneratedCode(v.code);
                              addToHistory(v.code);
                            }}
                            className="w-full rounded-lg bg-[#1F1F1F] py-1.5 text-[10px] font-medium text-white hover:bg-[#252525] transition-colors"
                          >
                            Restore Version
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                ) : activeSidebarTab === 'collaborators' ? (
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#555]">Collaborators</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 p-2 rounded-lg bg-[#161616] border border-[#1F1F1F]">
                        <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                          {user?.displayName?.[0] || user?.email?.[0] || 'U'}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="text-sm font-medium text-white truncate">{user?.displayName || 'You'}</div>
                          <div className="text-[10px] text-indigo-400">Owner • Online</div>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl border border-dashed border-[#1F1F1F] text-center">
                        <Users className="h-6 w-6 text-[#1F1F1F] mx-auto mb-2" />
                        <p className="text-[11px] text-[#555] mb-3">Invite your team to collaborate in real-time.</p>
                        <button 
                          onClick={() => setShowShareDialog(true)}
                          className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
                        >
                          Invite Collaborators
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={cn(
                      "flex gap-3",
                      msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#1F1F1F]",
                      msg.role === 'user' ? "bg-[#1F1F1F]" : "bg-indigo-900/20 text-indigo-400"
                    )}>
                      {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={cn(
                      "max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-indigo-600 text-white" 
                        : "bg-[#161616] text-[#D1D1D1] border border-[#1F1F1F]"
                    )}>
                      <div className="prose prose-invert prose-sm">
                        <ReactMarkdown>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}
                {isBuilding && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-900/20 text-indigo-400 border border-[#1F1F1F]">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className={cn(
                      "max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed",
                      "bg-[#161616] text-[#D1D1D1] border border-[#1F1F1F]"
                    )}>
                      {streamingMessage !== null ? (
                        <div className="prose prose-invert prose-sm">
                          <ReactMarkdown>
                            {streamingMessage || "Thinking..."}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[#888]">
                          <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </motion.div>
                          Building your app...
                        </div>
                      )}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </>
            )}
          </div>

              {/* Chat Input */}
              <div className="mt-4">
                <div className="relative">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Describe your app..."
                    className="w-full resize-none rounded-xl border border-[#1F1F1F] bg-[#161616] p-3 pr-12 text-sm text-white placeholder-[#555] focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    rows={3}
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!input.trim() || isBuilding}
                    className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white transition-all hover:bg-indigo-500 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-center text-[10px] text-[#555]">
                  Press Enter to send, Shift+Enter for new line
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* --- Main Content --- */}
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-14 items-center justify-between border-b border-[#1F1F1F] bg-[#0D0D0D] px-2 sm:px-4">
          <div className="flex items-center gap-2 sm:gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="rounded-md p-1 hover:bg-[#1F1F1F]"
              >
                <ChevronRight className="h-5 w-5 text-[#888]" />
              </button>
            )}
            <div className="flex items-center gap-2 max-w-[120px] sm:max-w-none">
              {isEditingName ? (
                <input 
                  autoFocus
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onBlur={handleUpdateProjectName}
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdateProjectName()}
                  className="bg-[#161616] border border-indigo-500/50 rounded px-2 py-0.5 text-xs sm:text-sm text-white focus:outline-none"
                />
              ) : (
                <span 
                  onClick={() => setIsEditingName(true)}
                  className="text-xs sm:text-sm font-medium text-[#D1D1D1] truncate cursor-pointer hover:text-white transition-colors"
                >
                  {currentProject?.name || 'New Project'}
                </span>
              )}
              {isSaving && (
                <div className="flex items-center gap-1 text-[10px] text-indigo-400">
                  <Save className="h-3 w-3 animate-pulse" />
                  <span className="hidden xs:inline">Saving...</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <div className="flex items-center rounded-lg bg-[#161616] p-1 border border-[#1F1F1F] mr-2">
              <button 
                onClick={() => setIsVibeMode(!isVibeMode)}
                className={cn(
                  "rounded-md p-1 transition-all duration-300",
                  isVibeMode ? "bg-indigo-600 text-white shadow-[0_0_10px_rgba(79,70,229,0.5)]" : "text-[#888] hover:text-white"
                )}
                title="Toggle Vibe Mode"
              >
                <Zap className={cn("h-4 w-4", isVibeMode && "animate-pulse")} />
              </button>
              <div className="w-[1px] h-3 bg-[#1F1F1F] mx-1" />
              <button 
                onClick={handleDebugTest}
                className="rounded-md p-1 text-[#888] hover:text-white transition-colors"
                title="Run Integration Tests"
              >
                <Bug className="h-4 w-4" />
              </button>
              <div className="w-[1px] h-3 bg-[#1F1F1F] mx-1" />
              <button 
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="rounded-md p-1 text-[#888] hover:text-white disabled:opacity-30"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button 
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className="rounded-md p-1 text-[#888] hover:text-white disabled:opacity-30"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>
            {currentProject && (
              <button 
                onClick={() => setShowShareDialog(true)}
                className="flex items-center gap-2 rounded-lg bg-indigo-600/10 px-2 sm:px-3 py-1.5 text-[10px] sm:text-xs font-medium text-indigo-400 border border-indigo-600/20 hover:bg-indigo-600/20"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden xs:inline">Share</span>
              </button>
            )}
            {generatedCode && (
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 rounded-lg bg-white/5 px-2 sm:px-3 py-1.5 text-[10px] sm:text-xs font-medium text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white transition-all"
                title="Export as Standalone HTML"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden xs:inline">Export</span>
              </button>
            )}
            <div className="hidden sm:block h-4 w-[1px] bg-[#1F1F1F]" />
            <div className="flex items-center rounded-lg bg-[#161616] p-1 border border-[#1F1F1F]">
              <button 
                onClick={() => setActiveTab('preview')}
                className={cn("px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-medium rounded-md transition-all", activeTab === 'preview' ? "bg-[#252525] text-white" : "text-[#888] hover:text-white")}
              >
                Preview
              </button>
              <button 
                onClick={() => setActiveTab('code')}
                className={cn("px-2 sm:px-3 py-1 text-[10px] sm:text-xs font-medium rounded-md transition-all", activeTab === 'code' ? "bg-[#252525] text-white" : "text-[#888] hover:text-white")}
              >
                Code
              </button>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <div className="h-4 w-[1px] bg-[#1F1F1F]" />
              <div className="flex items-center rounded-lg bg-[#161616] p-1 border border-[#1F1F1F]">
                <button 
                  onClick={() => setViewMode('desktop')}
                  className={cn("rounded-md p-1.5", viewMode === 'desktop' ? "bg-[#252525] text-white shadow-sm" : "text-[#888] hover:text-white")}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setViewMode('tablet')}
                  className={cn("rounded-md p-1.5", viewMode === 'tablet' ? "bg-[#252525] text-white shadow-sm" : "text-[#888] hover:text-white")}
                >
                  <Tablet className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setViewMode('mobile')}
                  className={cn("rounded-md p-1.5", viewMode === 'mobile' ? "bg-[#252525] text-white shadow-sm" : "text-[#888] hover:text-white")}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="h-4 w-[1px] bg-[#1F1F1F]" />
            <button className="hidden sm:flex items-center gap-2 rounded-lg bg-indigo-600 px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-medium text-white hover:bg-indigo-500">
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">Publish</span>
            </button>
          </div>
        </header>

        {/* Preview Area */}
        <div className="flex-1 overflow-hidden bg-[#0A0A0A] p-4 flex flex-col gap-4">
          <div className="flex-1 min-h-0 relative">
            <motion.div 
              layout
              className={cn(
                "relative h-full mx-auto overflow-hidden rounded-xl border border-[#1F1F1F] bg-white shadow-2xl transition-all duration-500",
                viewMode === 'desktop' ? "w-full" : 
                viewMode === 'tablet' ? "w-[600px]" : 
                "w-[320px]",
                isVibeMode && "shadow-[0_0_30px_rgba(79,70,229,0.15)] border-indigo-500/20"
              )}
            >
              {/* Browser Chrome */}
              <div className="flex h-8 items-center gap-2 border-b border-gray-100 bg-gray-50 px-3">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
                </div>
                <div className="mx-auto flex h-5 w-1/2 items-center justify-center rounded bg-white px-2 text-[10px] text-gray-400 border border-gray-200">
                  localhost:3000
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setGeneratedCode(generatedCode); // Trigger re-render
                      setTerminalLogs(prev => [...prev, { type: 'info', message: 'Manually reloaded preview', timestamp: new Date() }]);
                    }}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <RotateCcw className="h-3 w-3 text-gray-400" />
                  </button>
                </div>
              </div>

              {/* App Content */}
              <div className="h-[calc(100%-32px)] w-full overflow-auto bg-white">
                <ErrorBoundary onReset={() => setGeneratedCode(generatedCode)}>
                  {activeTab === 'code' ? (
                    <div className="h-full w-full">
                      <Editor
                        height="100%"
                        defaultLanguage="javascript"
                        theme="vs-dark"
                        value={generatedCode}
                        onChange={(value) => {
                          const newCode = value || '';
                          setGeneratedCode(newCode);
                          if (!isHistoryAction) {
                            debouncedAddToHistory(newCode);
                          }
                        }}
                        options={{
                          minimap: { enabled: false },
                          fontSize: 12,
                          lineNumbers: 'on',
                          scrollBeyondLastLine: false,
                          automaticLayout: true,
                          padding: { top: 16 },
                          fontFamily: "'JetBrains Mono', monospace"
                        }}
                      />
                    </div>
                  ) : isBuilding ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gray-50">
                      <motion.div 
                        animate={{ 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className={cn(
                          "flex h-16 w-16 items-center justify-center rounded-2xl text-indigo-600",
                          isVibeMode ? "bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]" : "bg-indigo-100"
                        )}
                      >
                        <Sparkles className="h-8 w-8" />
                      </motion.div>
                      <div className="text-center">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {isVibeMode ? "Vibe Coding..." : "Applying changes..."}
                        </h3>
                        <p className="text-xs text-gray-500">Updating your application with AI magic</p>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full w-full">
                      <iframe
                        srcDoc={generateSrcDoc(generatedCode)}
                        className="h-full w-full border-none"
                        title="Preview"
                        sandbox="allow-scripts"
                      />
                    </div>
                  )}
                </ErrorBoundary>
              </div>
            </motion.div>
          </div>

          {/* Terminal / Console */}
          <AnimatePresence>
            {isTerminalOpen && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 160, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="rounded-xl border border-[#1F1F1F] bg-[#0D0D0D] overflow-hidden flex flex-col shadow-2xl"
              >
                <div className="flex items-center justify-between px-4 py-2 border-b border-[#1F1F1F] bg-[#161616]">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <Terminal className="h-3 w-3" />
                    Terminal Output
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setTerminalLogs([])}
                      className="text-[10px] text-gray-500 hover:text-white transition-colors"
                    >
                      Clear
                    </button>
                    <button 
                      onClick={() => setIsTerminalOpen(false)}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto p-3 font-mono text-[11px] space-y-1">
                  {terminalLogs.length === 0 ? (
                    <div className="text-gray-600 italic">No logs to display...</div>
                  ) : (
                    terminalLogs.map((log, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-gray-600 shrink-0">[{log.timestamp.toLocaleTimeString()}]</span>
                        <span className={cn(
                          log.type === 'error' ? "text-red-400" : 
                          log.type === 'success' ? "text-green-400" : 
                          "text-gray-300"
                        )}>
                          {log.message}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Toolbar */}
        <footer className="flex h-10 items-center justify-between border-t border-[#1F1F1F] bg-[#0D0D0D] px-4">
          <div className="flex items-center gap-4 text-[10px] text-[#555]">
            <button 
              onClick={() => setIsTerminalOpen(!isTerminalOpen)}
              className={cn(
                "flex items-center gap-1 hover:text-white transition-colors",
                isTerminalOpen && "text-indigo-400"
              )}
            >
              <Terminal className="h-3 w-3" />
              Terminal
              {terminalLogs.filter(l => l.type === 'error').length > 0 && (
                <span className="flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[8px] text-white">
                  {terminalLogs.filter(l => l.type === 'error').length}
                </span>
              )}
            </button>
            <div className="flex items-center gap-1">
              <Code2 className="h-3 w-3" />
              Source
            </div>
            <div className="hidden xs:flex items-center gap-1">
              <Layout className="h-3 w-3" />
              Components
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-[#555]">
            <Globe className="h-3 w-3" />
            <span className="hidden xs:inline">Connected to Edge</span>
          </div>
        </footer>

        {/* Share Dialog */}
        <AnimatePresence>
          {showShareDialog && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md rounded-2xl border border-[#1F1F1F] bg-[#0D0D0D] p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">Share Project</h3>
                  <button onClick={() => setShowShareDialog(false)} className="text-gray-500 hover:text-white">
                    <Plus className="h-5 w-5 rotate-45" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase mb-2 block">Public Link</label>
                    <div className="flex gap-2">
                      <div className="flex-1 bg-[#161616] border border-[#1F1F1F] rounded-xl px-3 py-2 text-sm text-gray-400 truncate">
                        {`${window.location.origin}/published/${currentProject?.id}`}
                      </div>
                      <button 
                        onClick={() => copyToClipboard(`${window.location.origin}/published/${currentProject?.id}`)}
                        className="flex items-center justify-center h-10 w-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase mb-2 block">Invite Collaborators</label>
                    <div className="flex gap-2">
                      <input 
                        type="email" 
                        placeholder="email@example.com"
                        className="flex-1 bg-[#161616] border border-[#1F1F1F] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500/50"
                      />
                      <button className="bg-white text-black px-4 py-2 rounded-xl text-sm font-bold hover:bg-gray-200">
                        Invite
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#1F1F1F]">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Globe className="h-4 w-4" />
                        Anyone with link can view
                      </div>
                      <button 
                        onClick={() => window.open(`/published/${currentProject?.id}`, '_blank')}
                        className="text-indigo-400 hover:text-indigo-300 font-medium"
                      >
                        Open Live App
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
