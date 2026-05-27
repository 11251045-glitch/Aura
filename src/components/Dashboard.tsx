import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Layout, 
  Clock, 
  Settings, 
  LogOut, 
  ChevronRight, 
  Zap, 
  MoreVertical, 
  Trash2, 
  ExternalLink,
  Grid,
  List,
  Sparkles,
  Code2,
  Rocket,
  User,
  Bell,
  HelpCircle,
  Filter,
  Globe
} from 'lucide-react';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useNavigate, Link } from 'react-router-dom';
import { cn } from '../lib/utils';

interface Project {
  id: string;
  name: string;
  lastModified: Date;
  createdAt: Date;
  previewUrl?: string;
}

export default function Dashboard() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'projects' | 'templates' | 'settings'>('projects');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  useEffect(() => {
    if (user) {
      const tourCompleted = localStorage.getItem(`tour_completed_${user.uid}`);
      const onboarded = localStorage.getItem(`onboarded_${user.uid}`);
      if (onboarded && !tourCompleted) {
        setShowTour(true);
      }
    }
  }, [user]);

  const completeTour = () => {
    localStorage.setItem(`tour_completed_${user.uid}`, 'true');
    setShowTour(false);
  };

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
        lastModified: doc.data().lastModified?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })) as Project[];
      setProjects(projectsData);
      setLoadingProjects(false);
    }, (error) => {
      console.error("Dashboard Projects listener failed:", error);
      setLoadingProjects(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    setIsDeleting(id);
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(null);
    }
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const templates = [
    { id: 't1', name: 'SaaS Landing Page', icon: <Rocket className="h-5 w-5 text-indigo-400" />, color: 'bg-indigo-500/10', prompt: 'Create a modern SaaS landing page for a developer tool. Include a hero section with a centered CTA, a features grid, and a price comparison table.' },
    { id: 't2', name: 'E-commerce Store', icon: <Zap className="h-5 w-5 text-orange-400" />, color: 'bg-orange-500/10', prompt: 'Build a minimalist E-commerce store frontend. Include a header with search and cart, a product grid with hover effects, and a simple filter sidebar.' },
    { id: 't3', name: 'Personal Portfolio', icon: <User className="h-5 w-5 text-purple-400" />, color: 'bg-purple-500/10', prompt: 'Design a sleek personal portfolio for a creative developer. Feature a large typography hero, a scrolling work gallery, and a clean contact form.' },
    { id: 't4', name: 'Admin Dashboard', icon: <Layout className="h-5 w-5 text-blue-400" />, color: 'bg-blue-500/10', prompt: 'Create a comprehensive admin dashboard. Include a side navigation, stats cards with growth charts (using basic CSS or Lucide), and a data table.' },
  ];

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const handleTemplateClick = (prompt: string) => {
    navigate('/editor', { state: { initialPrompt: prompt } });
  };

  const tourSteps = [
    { title: "Start Building", text: "Click here to create your first app from scratch using AI.", target: "tour-new-project" },
    { title: "Use Templates", text: "Not sure where to start? Check out our pre-built templates.", target: "tour-templates" },
    { title: "Search Projects", text: "Easily find your projects as your collection grows.", target: "tour-search" }
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col md:flex-row">
      {/* Tour Overlay */}
      <AnimatePresence>
        {showTour && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] pointer-events-none"
          >
            <div className="absolute inset-0 bg-black/60 pointer-events-auto" onClick={completeTour} />
            <motion.div 
              key={tourStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute z-[101] bg-white text-black p-6 rounded-2xl w-72 shadow-2xl pointer-events-auto transition-all duration-500"
              style={{
                // Rough positioning - in a real app would use offset positions of target elements
                top: tourStep === 0 ? '80px' : tourStep === 1 ? '300px' : '80px',
                right: tourStep === 0 ? '40px' : 'auto',
                left: tourStep === 1 ? '280px' : tourStep === 2 ? '300px' : 'auto',
              }}
            >
              <h4 className="font-bold mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                {tourSteps[tourStep].title}
              </h4>
              <p className="text-xs text-gray-600 mb-6">{tourSteps[tourStep].text}</p>
              <div className="flex items-center justify-between">
                <div className="text-[10px] text-gray-400">Step {tourStep + 1} of {tourSteps.length}</div>
                <button 
                  onClick={() => tourStep === tourSteps.length - 1 ? completeTour() : setTourStep(tourStep + 1)}
                  className="bg-black text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-800 transition-all"
                >
                  {tourStep === tourSteps.length - 1 ? "Got it!" : "Next"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-[#0D0D0D]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Aura</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-gray-400 hover:text-white"
        >
          <Grid className="h-6 w-6" />
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-0 z-50 md:relative md:flex w-64 border-r border-white/5 bg-[#0D0D0D] flex-col transition-transform duration-300 md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">Aura</span>
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden p-2 text-gray-400 hover:text-white"
            >
              <ChevronRight className="h-5 w-5 rotate-180" />
            </button>
          </div>

          <nav className="space-y-1">
            <button 
              onClick={() => { setActiveTab('projects'); setIsMobileMenuOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === 'projects' ? "bg-indigo-600/10 text-indigo-400" : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Grid className="h-4 w-4" />
              Projects
            </button>
            <button 
              id="tour-templates"
              onClick={() => { setActiveTab('templates'); setIsMobileMenuOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === 'templates' ? "bg-indigo-600/10 text-indigo-400" : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Layout className="h-4 w-4" />
              Templates
            </button>
            <button 
              onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                activeTab === 'settings' ? "bg-indigo-600/10 text-indigo-400" : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
            <Link 
              to="/home"
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Globe className="h-4 w-4" />
              Landing Page
            </Link>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium truncate">{user?.email?.split('@')[0]}</div>
              <div className="text-xs text-gray-500 truncate">{user?.email}</div>
            </div>
          </div>
          <button 
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b border-white/5 bg-[#0D0D0D]/50 backdrop-blur-md sticky top-0 z-10 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full" id="tour-search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#161616] border border-white/5 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 ml-4">
            <button className="hidden sm:block p-2 text-gray-400 hover:text-white transition-colors">
              <Bell className="h-5 w-5" />
            </button>
            <button 
              id="tour-new-project"
              onClick={() => navigate('/editor')}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-lg shadow-indigo-600/20"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden xs:inline">New Project</span>
            </button>
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'projects' && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">My Projects</h1>
                    <p className="text-gray-500 text-sm">Manage and edit your AI-generated applications.</p>
                  </div>
                  <div className="flex items-center gap-2 bg-[#161616] p-1 rounded-lg border border-white/5 self-start">
                    <button 
                      onClick={() => setViewMode('grid')}
                      className={cn("p-1.5 rounded-md transition-all", viewMode === 'grid' ? "bg-white/10 text-white" : "text-gray-500 hover:text-white")}
                    >
                      <Grid className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => setViewMode('list')}
                      className={cn("p-1.5 rounded-md transition-all", viewMode === 'list' ? "bg-white/10 text-white" : "text-gray-500 hover:text-white")}
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {loadingProjects ? (
                  <div className={cn(
                    "grid gap-6",
                    viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
                  )}>
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="bg-[#0D0D0D] border border-white/5 rounded-2xl h-64 animate-pulse">
                        <div className="aspect-video bg-white/5" />
                        <div className="p-4 space-y-3">
                          <div className="h-4 bg-white/5 rounded w-3/4" />
                          <div className="h-3 bg-white/5 rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-white/5 rounded-3xl bg-[#0D0D0D]/50">
                    <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4">
                      <Sparkles className="h-8 w-8 text-indigo-400" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No projects found</h3>
                    <p className="text-gray-500 text-sm mb-6">Start by creating your first AI-powered application.</p>
                    <button 
                      onClick={() => navigate('/editor')}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-semibold transition-all"
                    >
                      Create Project
                    </button>
                  </div>
                ) : (
                  <div className={cn(
                    "grid gap-6",
                    viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
                  )}>
                    {filteredProjects.map(project => (
                      <Link 
                        to={`/editor/${project.id}`}
                        key={project.id}
                        className={cn(
                          "group relative bg-[#0D0D0D] border border-white/5 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all",
                          viewMode === 'list' && "flex items-center p-4"
                        )}
                      >
                        {viewMode === 'grid' ? (
                          <>
                            <div className="aspect-video relative overflow-hidden">
                              <div className="absolute inset-0 bg-[#161616] flex items-center justify-center">
                                <div className="text-center group-hover:scale-110 transition-transform duration-500">
                                  <div className="h-16 w-16 rounded-2xl bg-[#0D0D0D] border border-white/5 flex items-center justify-center mb-2 shadow-xl group-hover:shadow-indigo-500/20 transition-all">
                                    <Code2 className="h-8 w-8 text-indigo-500/50 group-hover:text-indigo-400 group-hover:animate-pulse" />
                                  </div>
                                  <div className="flex gap-1 justify-center opacity-30">
                                    <div className="h-1 w-4 bg-gray-500 rounded-full" />
                                    <div className="h-1 w-2 bg-gray-500 rounded-full" />
                                  </div>
                                </div>
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                <span className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                  <Rocket className="h-3 w-3 text-indigo-400" />
                                  Launch Development
                                </span>
                              </div>
                            </div>
                            <div className="p-4 bg-[#0D0D0D]">
                              <div className="flex items-center justify-between mb-2">
                                <h3 className="text-sm font-bold truncate pr-4 text-white group-hover:text-indigo-400 transition-colors">{project.name}</h3>
                                <div className="flex items-center gap-2">
                                  <button 
                                    onClick={(e) => handleDeleteProject(project.id, e)}
                                    disabled={isDeleting === project.id}
                                    className="p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-all disabled:opacity-50"
                                    title="Delete Project"
                                  >
                                    <Trash2 className={cn("h-3.5 w-3.5", isDeleting === project.id && "animate-spin")} />
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center justify-between mt-4">
                                <div className="flex items-center gap-3 text-[10px] text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatRelativeTime(project.lastModified)}
                                  </span>
                                </div>
                                <div className="flex -space-x-2">
                                   <div className="h-5 w-5 rounded-full border-2 border-[#0D0D0D] bg-indigo-500 flex items-center justify-center text-[8px] font-bold">R</div>
                                   <div className="h-5 w-5 rounded-full border-2 border-[#0D0D0D] bg-purple-500 flex items-center justify-center text-[8px] font-bold">T</div>
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="h-12 w-12 rounded-xl bg-[#161616] flex items-center justify-center mr-4 group-hover:bg-indigo-500/10 transition-colors">
                              <Layout className="h-6 w-6 text-gray-600 group-hover:text-indigo-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate group-hover:text-indigo-400 transition-colors">{project.name}</h3>
                              <p className="text-xs text-gray-500">Last modified {formatRelativeTime(project.lastModified)}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <button 
                                onClick={(e) => handleDeleteProject(project.id, e)}
                                disabled={isDeleting === project.id}
                                className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all disabled:opacity-50"
                              >
                                <Trash2 className={cn("h-4 w-4", isDeleting === project.id && "animate-spin")} />
                              </button>
                              <ChevronRight className="h-5 w-5 text-gray-700 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                            </div>
                          </>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'templates' && (
              <motion.div
                key="templates"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="mb-8">
                  <h1 className="text-2xl font-bold mb-1">Templates</h1>
                  <p className="text-gray-500 text-sm">Start with a pre-built foundation.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {templates.map(template => (
                    <button 
                      key={template.id}
                      onClick={() => handleTemplateClick(template.prompt)}
                      className="group p-6 bg-[#0D0D0D] border border-white/5 rounded-2xl text-left hover:border-indigo-500/50 transition-all"
                    >
                      <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", template.color)}>
                        {template.icon}
                      </div>
                      <h3 className="font-semibold mb-2">{template.name}</h3>
                      <p className="text-xs text-gray-500 mb-4">A professional starting point for your next project.</p>
                      <div className="flex items-center text-xs font-semibold text-indigo-400 group-hover:gap-2 transition-all">
                        Use Template
                        <ChevronRight className="h-3 w-3" />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="mb-8">
                  <h1 className="text-2xl font-bold mb-1">Settings</h1>
                  <p className="text-gray-500 text-sm">Manage your account and preferences.</p>
                </div>
                <div className="max-w-2xl space-y-6">
                  <div className="p-6 bg-[#0D0D0D] border border-white/5 rounded-2xl">
                    <h3 className="font-semibold mb-4">Profile Information</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
                        <input 
                          type="text" 
                          disabled 
                          value={user?.email || ''} 
                          className="w-full bg-[#161616] border border-white/5 rounded-lg px-4 py-2 text-sm text-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Display Name</label>
                        <input 
                          type="text" 
                          placeholder="Your Name" 
                          className="w-full bg-[#161616] border border-white/5 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500/50"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-[#0D0D0D] border border-white/5 rounded-2xl">
                    <h3 className="font-semibold mb-4 text-red-400">Danger Zone</h3>
                    <p className="text-xs text-gray-500 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                    <button className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-sm font-semibold hover:bg-red-500/20 transition-all">
                      Delete Account
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
