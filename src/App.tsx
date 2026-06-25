import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Project } from "./types";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import Chatbot from "./components/Chatbot";
import Discovery from "./components/Discovery";
import ProjectDetails from "./components/ProjectDetails";
import ResourceHub from "./components/ResourceHub";
import Leaderboard from "./components/Leaderboard";
import CommunityFeed from "./components/CommunityFeed";
import Walkthrough from "./components/Walkthrough";
import MentorWidget from "./components/MentorWidget";
import Roadmap from "./components/Roadmap";
import { useMentor } from "./components/MentorContext";
import { Compass, BookOpen, Calendar, Brain, Library, Trophy, Globe, Moon, Sun, LogOut, Flame, Sparkles, CheckCircle, AlertTriangle } from "lucide-react";

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("ideacraft_token"));
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "discovery" | "roadmap" | "chatbot" | "resources" | "leaderboard" | "showcase">("dashboard");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(localStorage.getItem("theme") === "dark");
  const [initializing, setInitializing] = useState(true);
  const [showWalkthrough, setShowWalkthrough] = useState(false);

  const { openMentor } = useMentor();

  // Onboarding trigger
  useEffect(() => {
    if (user && localStorage.getItem("ideacraft_onboarded") !== "true") {
      setShowWalkthrough(true);
    }
  }, [user]);

  // Handle path /mentor and redirect to dashboard tab
  useEffect(() => {
    if (window.location.pathname === "/mentor") {
      localStorage.setItem("open_mentor_on_load", "true");
      window.history.replaceState({}, "", "/");
      setActiveTab("dashboard");
    }
  }, []);

  // Initialize theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Fetch current user and standard projects
  useEffect(() => {
    const fetchUserAndProjects = async () => {
      try {
        const projRes = await fetch("/api/projects");
        const projData = await projRes.json();
        setProjects(projData);

        if (token) {
          const userRes = await fetch("/api/auth/current", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (userRes.ok) {
            const userData = await userRes.json();
            setUser(userData);
          } else {
            // Token expired or invalid
            handleLogout();
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setInitializing(false);
      }
    };

    fetchUserAndProjects();
  }, [token]);

  const handleAuthSuccess = (newToken: string, authenticatedUser: User) => {
    localStorage.setItem("ideacraft_token", newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setActiveTab("dashboard");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem("ideacraft_token");
      setToken(null);
      setUser(null);
      setSelectedProject(null);
    }
  };

  const handleEnrollProject = async (projectId: string, customProject?: any) => {
    if (!token) return;
    try {
      const response = await fetch("/api/projects/enroll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectId, customProject }),
      });
      const updatedUser = await response.json();
      if (response.ok) {
        setUser(updatedUser);
        setToast({ message: "Successfully Enrolled! Opening your project roadmap...", type: "success" });
        setTimeout(() => {
          setToast(null);
          // Set active tab to roadmap
          setActiveTab("roadmap");
        }, 2200);
      } else {
        setToast({ message: updatedUser.error || "Failed to enroll in project.", type: "error" });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (err) {
      console.error(err);
      setToast({ message: "Could not connect to the enrollment server.", type: "error" });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleEnrollCustomProject = (customProj: any) => {
    // Add custom recommendation to standard project roster
    setProjects((prev) => {
      if (prev.find((p) => p.id === customProj.id)) return prev;
      return [customProj, ...prev];
    });

    // Automatically trigger enrollment call
    handleEnrollProject(customProj.id, customProj);
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-xs text-slate-400">
        <div className="space-y-4 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent mx-auto" />
          <p className="font-medium">Initializing IdeaCraft core environments...</p>
        </div>
      </div>
    );
  }

  // Auth flow view
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <Auth onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between p-6">
        <div className="space-y-8">
          {/* Logo Brand */}
          <div className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-sm">
              I
            </div>
            <div>
              <span className="font-bold font-display text-slate-900 dark:text-white block tracking-tight">IdeaCraft</span>
              <span className="text-[10px] font-mono text-indigo-500 font-semibold tracking-wider uppercase">AI Synergy</span>
            </div>
          </div>

          {/* Quick Streak Indicator */}
          <div className="p-3 bg-orange-50/50 dark:bg-orange-950/20 border border-orange-100/40 dark:border-orange-900/20 rounded-xl flex items-center space-x-2.5">
            <Flame className="h-5 w-5 text-orange-500 fill-orange-500/10" />
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Class Streak</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono">{user.streak} Days active</span>
            </div>
          </div>

          {/* Tab Navigation links */}
          <nav className="space-y-1 text-xs font-medium">
            <button
              onClick={() => { setSelectedProject(null); setActiveTab("dashboard"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "dashboard" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Compass className="h-4.5 w-4.5" />
              <span>Student Dashboard</span>
            </button>

            <button
              onClick={() => { setSelectedProject(null); setActiveTab("discovery"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "discovery" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <BookOpen className="h-4.5 w-4.5" />
              <span>Syllabus Catalog</span>
            </button>

            <button
              onClick={() => { setSelectedProject(null); setActiveTab("roadmap"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "roadmap" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Calendar className="h-4.5 w-4.5" />
              <span>Project Roadmap</span>
            </button>

            <button
              onClick={() => { setSelectedProject(null); setActiveTab("chatbot"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "chatbot" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Brain className="h-4.5 w-4.5" />
              <span>AI Director Bot</span>
            </button>

            <button
              onClick={() => { setSelectedProject(null); setActiveTab("resources"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "resources" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Library className="h-4.5 w-4.5" />
              <span>Resource Hub</span>
            </button>

            <button
              onClick={() => { setSelectedProject(null); setActiveTab("leaderboard"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "leaderboard" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Trophy className="h-4.5 w-4.5" />
              <span>Innovation Arena</span>
            </button>

            <button
              onClick={() => { setSelectedProject(null); setActiveTab("showcase"); }}
              className={`w-full text-left p-3 rounded-xl flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "showcase" && !selectedProject ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Globe className="h-4.5 w-4.5" />
              <span>Student Showcase</span>
            </button>
          </nav>
        </div>

        {/* Footer actions */}
        <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Interface Mode</span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />}
            </button>
          </div>

          <button
            onClick={() => setShowWalkthrough(true)}
            className="w-full py-2 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg text-[11px] font-semibold text-slate-500 flex items-center justify-center space-x-1.5 transition-colors cursor-pointer border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/20"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Replay Platform Tour</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content container */}
      <main className="flex-1 p-8 overflow-y-auto max-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedProject ? `project-${selectedProject.id}` : activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            {selectedProject ? (
              <ProjectDetails
                project={selectedProject}
                user={user}
                onBack={() => setSelectedProject(null)}
                onUpdateUser={(updatedUser) => setUser(updatedUser)}
              />
            ) : (
              <>
                {activeTab === "dashboard" && (
                  <Dashboard
                    user={user}
                    onUpdateProfile={(updated) => setUser(updated)}
                    projects={projects}
                    onSelectProject={(proj) => {
                      setSelectedProject(proj);
                      openMentor(proj.name, proj.techStack);
                    }}
                  />
                )}
                {activeTab === "discovery" && (
                  <Discovery
                    projects={projects}
                    userEnrolledIds={user.enrolledProjectIds}
                    onEnrollProject={handleEnrollProject}
                    onSelectProjectDetails={(proj) => {
                      setSelectedProject(proj);
                      openMentor(proj.name, proj.techStack);
                    }}
                    onAddProject={(newProj) => setProjects((prev) => [newProj, ...prev])}
                  />
                )}
                {activeTab === "roadmap" && (
                  <Roadmap
                    user={user}
                    projects={projects}
                    onSelectProject={(proj) => {
                      setSelectedProject(proj);
                      openMentor(proj.name, proj.techStack);
                    }}
                    onNavigateToDiscovery={() => setActiveTab("discovery")}
                  />
                )}
                {activeTab === "chatbot" && (
                  <Chatbot
                    user={user}
                    projects={projects}
                    onEnrollProject={handleEnrollProject}
                    onEnrollCustomProject={handleEnrollCustomProject}
                    onNavigateToDiscovery={() => setActiveTab("discovery")}
                  />
                )}
                {activeTab === "resources" && <ResourceHub />}
                {activeTab === "leaderboard" && <Leaderboard />}
                {activeTab === "showcase" && <CommunityFeed currentUserId={user.id} />}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global AI Mentor Widget drawer and FAB */}
      <MentorWidget />

      {/* Interactive Platform Walkthrough Tour */}
      <AnimatePresence>
        {showWalkthrough && (
          <Walkthrough onClose={() => setShowWalkthrough(false)} />
        )}
      </AnimatePresence>

      {/* Floating Toast Alerts */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 max-w-sm flex items-center space-x-3 p-4 rounded-2xl bg-slate-900 dark:bg-slate-950 text-white shadow-2xl border border-slate-800"
          >
            {toast.type === "success" ? (
              <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0 animate-bounce" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 animate-pulse" />
            )}
            <p className="text-xs font-semibold leading-relaxed text-slate-100">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
