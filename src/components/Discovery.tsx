import React, { useState } from "react";
import { Project } from "../types";
import { Search, SlidersHorizontal, BookOpen, Clock, Award, CheckCircle, TrendingUp, Plus, X } from "lucide-react";

interface DiscoveryProps {
  projects: Project[];
  userEnrolledIds: string[];
  onEnrollProject: (projectId: string) => void;
  onSelectProjectDetails: (project: Project) => void;
  onAddProject: (project: Project) => void;
}

export default function Discovery({ projects, userEnrolledIds, onEnrollProject, onSelectProjectDetails, onAddProject }: DiscoveryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedRelevance, setSelectedRelevance] = useState<string>("All");

  // Custom blueprint poster states
  const [showPostForm, setShowPostForm] = useState(false);
  const [postName, setPostName] = useState("");
  const [postDescription, setPostDescription] = useState("");
  const [postDifficulty, setPostDifficulty] = useState("Intermediate");
  const [postDuration, setPostDuration] = useState("3 Weeks");
  const [postTech, setPostTech] = useState("");
  const [postPrereq, setPostPrereq] = useState("");
  const [postOverview, setPostOverview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePostProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postName || !postDescription) {
      alert("Project name and description are required.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: postName,
          description: postDescription,
          difficulty: postDifficulty,
          duration: postDuration,
          techStack: postTech,
          prerequisites: postPrereq,
          overview: postOverview
        })
      });
      if (response.ok) {
        const newProject = await response.json();
        onAddProject(newProject);
        alert(`Success! Successfully posted your project: "${postName}". It is now listed in the catalog.`);
        setShowPostForm(false);
        // Reset form
        setPostName("");
        setPostDescription("");
        setPostDifficulty("Intermediate");
        setPostDuration("3 Weeks");
        setPostTech("");
        setPostPrereq("");
        setPostOverview("");
      } else {
        const errData = await response.json();
        alert(errData.error || "Failed to post project.");
      }
    } catch (err) {
      console.error(err);
      alert("Error posting project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.techStack.some((tech) => tech.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDifficulty = selectedDifficulty === "All" || project.difficulty === selectedDifficulty;
    const matchesRelevance = selectedRelevance === "All" || project.industryRelevance === selectedRelevance;

    return matchesSearch && matchesDifficulty && matchesRelevance;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 h-44 w-44 rounded-full bg-indigo-500/10 blur-2xl -mr-10 -mt-10" />
        <div className="space-y-2 relative z-10">
          <h1 className="text-xl md:text-2xl font-bold font-display">Discover High-Impact Blueprints</h1>
          <p className="text-slate-400 text-xs md:text-sm max-w-xl leading-relaxed">
            Choose from standard, curated syllabus courses, or post your own custom project blueprints to enroll yourself and share with others.
          </p>
        </div>
        <button
          onClick={() => setShowPostForm(true)}
          className="mt-4 md:mt-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold font-display shadow-sm transition-all cursor-pointer z-10 flex items-center space-x-2 shrink-0 self-start md:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>Post Custom Blueprint</span>
        </button>
      </div>

      {/* Post Blueprint Modal Overlay */}
      {showPostForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold font-display text-slate-850 dark:text-slate-100">Post Custom Project Blueprint</h2>
              <button
                onClick={() => setShowPostForm(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePostProject} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Decentralized Identity Management Protocol"
                  value={postName}
                  onChange={(e) => setPostName(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  High-Impact Description *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Briefly summarize the goal, real-world utility, and learning outcomes of this project blueprint..."
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={postDifficulty}
                    onChange={(e) => setPostDifficulty(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    Estimated Duration
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 3 Weeks"
                    value={postDuration}
                    onChange={(e) => setPostDuration(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Tech Stack (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="React, Tailwind, Node.js, Express"
                  value={postTech}
                  onChange={(e) => setPostTech(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  Prerequisites (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Basic Javascript, Familiarity with REST APIs"
                  value={postPrereq}
                  onChange={(e) => setPostPrereq(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                  In-Depth Overview (for detailed syllabus views)
                </label>
                <textarea
                  rows={3}
                  placeholder="Optional: Elaborate on how students should build, structure, and deploy this project..."
                  value={postOverview}
                  onChange={(e) => setPostOverview(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Posting Blueprint..." : "Publish Blueprint"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 pl-10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            placeholder="Search projects, technologies (e.g. Scikit, Solidity)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Difficulty */}
        <div>
          <select
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
          >
            <option value="All">Difficulty: All</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Relevance */}
        <div>
          <select
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500"
            value={selectedRelevance}
            onChange={(e) => setSelectedRelevance(e.target.value)}
          >
            <option value="All">Relevance: All</option>
            <option value="High">High Demand</option>
            <option value="Medium">Medium Demand</option>
            <option value="Low">Low Demand</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          const isEnrolled = userEnrolledIds.includes(project.id);
          return (
            <div
              key={project.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 font-mono">
                  <span className="flex items-center space-x-1">
                    <BookOpen className="h-3 w-3" />
                    <span>{project.difficulty}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{project.duration}</span>
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-display line-clamp-1">{project.name}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-400 line-clamp-3 leading-relaxed">{project.description}</p>
                
                {/* Tech Badges */}
                <div className="flex flex-wrap gap-1 pt-1.5">
                  {project.techStack.map((tech, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-mono text-[9px] border border-slate-100 dark:border-slate-800/60">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-50 dark:border-slate-800/50 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center space-x-1">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>Relevance</span>
                  </span>
                  <span className={`font-semibold ${project.industryRelevance === "High" ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"}`}>
                    {project.industryRelevance}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center space-x-1">
                    <Award className="h-3.5 w-3.5" />
                    <span>Resume Weight</span>
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">{project.resumeRating}/10</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onSelectProjectDetails(project)}
                    className="py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950 font-semibold text-xs transition-colors cursor-pointer text-center"
                  >
                    Syllabus
                  </button>

                  {isEnrolled ? (
                    <button
                      onClick={() => onSelectProjectDetails(project)}
                      className="py-2 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/40 text-green-600 dark:text-green-400 font-semibold text-xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Active</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onEnrollProject(project.id)}
                      className="py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Enroll
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <Search className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No project templates matched your filter guidelines.</p>
          </div>
        )}
      </div>
    </div>
  );
}
