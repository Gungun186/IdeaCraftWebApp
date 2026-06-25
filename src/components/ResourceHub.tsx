import React, { useState, useEffect } from "react";
import { ResourceItem } from "../types";
import { Search, Library, FileText, Video, HelpCircle, ExternalLink, BookmarkCheck, BookOpen, Github } from "lucide-react";

export default function ResourceHub() {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  const techTags = [
    "All",
    "Python",
    "React",
    "FastAPI",
    "SQL",
    "Git",
    "Machine Learning",
    "Docker",
    "JavaScript",
    "Node.js",
    "MongoDB",
    "React Native",
    "Next.js",
    "Solidity"
  ];

  const typeFilters = [
    { value: "All", label: "All Formats" },
    { value: "documentation", label: "Docs" },
    { value: "article", label: "Articles" },
    { value: "video", label: "Videos" },
    { value: "cheatsheet", label: "Cheat Sheets" },
    { value: "repo", label: "GitHub Repos" },
    { value: "practice", label: "Practice" }
  ];

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const response = await fetch("/api/resources");
        const data = await response.json();
        setResources(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  const filteredResources = resources.filter((res) => {
    const matchesSearch =
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (res.description && res.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      res.technology.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTech = selectedTech === "All" || res.technology === selectedTech;
    
    // Normalize type string to map both old and new schemas
    const resourceType = res.type === "cheat_sheet" ? "cheatsheet" :
                         res.type === "repository" ? "repo" :
                         res.type === "practice_question" ? "practice" :
                         res.type === "document" ? "documentation" : res.type;
                         
    const matchesType = selectedType === "All" || resourceType === selectedType;

    return matchesSearch && matchesTech && matchesType;
  });

  const getIconForType = (type: string) => {
    const normalized = type === "cheat_sheet" ? "cheatsheet" :
                       type === "repository" ? "repo" :
                       type === "practice_question" ? "practice" :
                       type === "document" ? "documentation" : type;

    switch (normalized) {
      case "video":
        return <Video className="h-5 w-5 text-red-500" />;
      case "cheatsheet":
        return <BookmarkCheck className="h-5 w-5 text-amber-500" />;
      case "documentation":
        return <BookOpen className="h-5 w-5 text-emerald-500" />;
      case "article":
        return <FileText className="h-5 w-5 text-blue-500" />;
      case "repo":
        return <Github className="h-5 w-5 text-slate-700 dark:text-slate-300" />;
      case "practice":
        return <HelpCircle className="h-5 w-5 text-purple-500" />;
      default:
        return <Library className="h-5 w-5 text-indigo-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 h-44 w-44 rounded-full bg-white/10 blur-xl -mr-10 -mt-10" />
        <div className="space-y-2 relative z-10">
          <h1 className="text-xl md:text-2xl font-bold font-display">Resource Knowledge Hub</h1>
          <p className="text-indigo-100 text-xs md:text-sm max-w-xl leading-relaxed">
            Access curated documentations, official cheatsheets, quick-start videos, and verified practices to advance your milestone builds.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
        {/* Search & Resource Type Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 pl-10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Search by keywords, tech, descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="flex flex-wrap gap-1 bg-slate-50 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800/40">
            {typeFilters.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setSelectedType(tf.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedType === tf.value
                    ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/60 dark:border-slate-800/60"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        {/* Separator line */}
        <div className="border-t border-slate-100 dark:border-slate-800/60" />

        {/* Tech tags */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Filter by Technology</span>
          <div className="flex flex-wrap gap-1.5">
            {techTags.map((tech) => (
              <button
                key={tech}
                onClick={() => setSelectedTech(tech)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  selectedTech === tech
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950"
                }`}
              >
                {tech}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs animate-pulse">Loading curated hub materials...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex items-start space-x-4 relative"
            >
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl flex-shrink-0 border border-slate-100 dark:border-slate-800/40">
                {getIconForType(res.type)}
              </div>

              <div className="space-y-2 flex-1">
                <div className="flex justify-between items-center text-[10px] font-mono font-semibold text-indigo-500">
                  <span className="uppercase">
                    {res.type === "cheat_sheet" ? "cheat sheet" :
                     res.type === "repository" ? "repo" :
                     res.type === "practice_question" ? "practice" : res.type.replace("_", " ")}
                  </span>
                  <span>{res.technology}</span>
                </div>

                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 font-display line-clamp-1">
                  {res.title}
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                  {res.description || `High-quality official ${res.type} reference resource designed to build production-grade implementations.`}
                </p>

                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 text-[11px] font-bold text-indigo-500 hover:underline pt-1.5"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}

          {filteredResources.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <Library className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">No documentation records matched your filter requirements.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
