import React, { useState, useEffect } from "react";
import { Project, User } from "../types";
import { Compass, Calendar, CheckCircle2, ChevronRight, Award, Play, BookOpen, Clock, AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";

interface RoadmapProps {
  user: User;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onNavigateToDiscovery: () => void;
}

interface RoadmapDay {
  day: number;
  title: string;
  topics: string[];
  tasks: string[];
  videos: string[];
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
  };
  assignment: string;
}

export default function Roadmap({ user, projects, onSelectProject, onNavigateToDiscovery }: RoadmapProps) {
  const enrolledProjects = projects.filter((p) => user.enrolledProjectIds.includes(p.id));
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    enrolledProjects.length > 0 ? enrolledProjects[0].id : null
  );
  const [roadmapData, setRoadmapData] = useState<RoadmapDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected project object
  const activeProject = enrolledProjects.find(p => p.id === selectedProjectId);

  useEffect(() => {
    if (!selectedProjectId) return;

    const fetchRoadmap = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("ideacraft_token");
        const res = await fetch(`/api/projects/roadmap/${selectedProjectId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRoadmapData(data);
        } else {
          setError("Failed to fetch roadmap details.");
        }
      } catch (err) {
        console.error("Error fetching roadmap:", err);
        setError("Could not load roadmap data.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmap();
  }, [selectedProjectId]);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 relative overflow-hidden border border-slate-800 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl -ml-20 -mb-20" />
        
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 font-mono text-[10px] uppercase tracking-wider w-fit font-semibold">
            Custom Career Blueprint
          </div>
          <h1 className="text-3xl font-bold font-display tracking-tight text-white">Your Technical Roadmap</h1>
          <p className="text-slate-300 text-xs leading-relaxed">
            Here is your dynamic sequence of enrolled projects. Tackle them day-by-day to build production-grade architectures, bridge your core technical gaps, and accumulate portfolio certificates.
          </p>
        </div>
      </div>

      {enrolledProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-6 shadow-sm">
          <div className="h-16 w-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto">
            <Compass className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white font-display">No Enrolled Projects</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              You haven't enrolled in any project syllabus paths yet. Explore the Syllabus Catalog or talk to your AI Director to generate dynamic custom proposals!
            </p>
          </div>
          <button
            onClick={onNavigateToDiscovery}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-500/10 cursor-pointer"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar: Enrolled Projects List */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider px-1">Enrolled Tracks</h2>
            <div className="space-y-3">
              {enrolledProjects.map((p) => {
                const isSelected = p.id === selectedProjectId;
                const isCompleted = user.completedProjectIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start justify-between cursor-pointer ${
                      isSelected
                        ? "bg-white dark:bg-slate-900 border-indigo-500 dark:border-indigo-400 shadow-md ring-1 ring-indigo-100 dark:ring-indigo-950/30"
                        : "bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                    }`}
                  >
                    <div className="space-y-2 flex-1 pr-3">
                      <div className="flex items-center space-x-1.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                          p.difficulty === "Advanced" 
                            ? "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/20"
                            : p.difficulty === "Intermediate"
                            ? "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/20"
                            : "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/20"
                        }`}>
                          {p.difficulty}
                        </span>
                        {isCompleted && (
                          <span className="flex items-center space-x-0.5 text-[10px] text-green-600 font-bold">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Done</span>
                          </span>
                        )}
                      </div>
                      <h4 className="font-semibold text-slate-800 dark:text-white text-xs font-display line-clamp-1">{p.name}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-1">{p.techStack.join(", ")}</p>
                    </div>
                    <ChevronRight className={`h-4 w-4 text-slate-400 transition-transform ${isSelected ? "translate-x-1 text-indigo-500" : ""}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Area: Sequential Day-by-Day Roadmap Details */}
          <div className="lg:col-span-8">
            {activeProject && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
                {/* Active Project Header Info */}
                <div className="border-b border-slate-100 dark:border-slate-800/50 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">{activeProject.name}</h2>
                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 font-mono">
                      <span className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{activeProject.duration || "7 Days"}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1 text-indigo-600 dark:text-indigo-400 font-semibold">
                        <Award className="h-3 w-3" />
                        <span>Resume Impact: {activeProject.resumeRating || 8}/10</span>
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => onSelectProject(activeProject)}
                    className="px-4 py-2 bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800/50 dark:hover:bg-indigo-950/20 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer self-start md:self-auto"
                  >
                    <span>Launch Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {loading ? (
                  <div className="py-12 flex flex-col items-center justify-center space-y-3 text-xs text-slate-400">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-indigo-500 border-t-transparent" />
                    <span>Synthesizing roadmap nodes with AI...</span>
                  </div>
                ) : error ? (
                  <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : (
                  <div className="space-y-8 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
                    {roadmapData.map((dayItem, index) => {
                      return (
                        <div key={dayItem.day} className="relative pl-12 space-y-4">
                          {/* Left bullet/number bubble */}
                          <div className="absolute left-1.5 top-0 h-9 w-9 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {dayItem.day}
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white font-display">
                              Milestone {dayItem.day}: {dayItem.title}
                            </h3>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            {/* Focus Topics */}
                            <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40 space-y-2">
                              <h4 className="font-bold text-slate-600 dark:text-slate-400 flex items-center space-x-1.5">
                                <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                                <span>Core Objectives</span>
                              </h4>
                              <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400 list-disc list-inside">
                                {dayItem.topics?.map((topic, i) => (
                                  <li key={i}>{topic}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Actionable Coding Tasks */}
                            <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40 space-y-2">
                              <h4 className="font-bold text-slate-600 dark:text-slate-400 flex items-center space-x-1.5">
                                <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                                <span>Sprint Backlog</span>
                              </h4>
                              <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400 list-disc list-inside">
                                {dayItem.tasks?.map((task, i) => (
                                  <li key={i}>{task}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Interactive Section */}
                          <div className="bg-indigo-50/30 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-900/20 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase font-mono font-semibold text-indigo-500 tracking-wider">Project Assignment</span>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                {dayItem.assignment}
                              </p>
                            </div>
                            {dayItem.videos && dayItem.videos.length > 0 && (
                              <a
                                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(dayItem.videos[0])}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-semibold flex items-center space-x-1 cursor-pointer flex-shrink-0 transition-colors shadow-sm"
                              >
                                <Play className="h-3 w-3 fill-white" />
                                <span>Watch Learning Video</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
