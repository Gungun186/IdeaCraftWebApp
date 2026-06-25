import React, { useState, useEffect } from "react";
import { CommunityProject, Comment } from "../types";
import { Heart, Bookmark, Star, MessageSquare, Github, ExternalLink, Send, ArrowUpRight, Plus, X, Code, Globe, AlertCircle } from "lucide-react";

interface CommunityFeedProps {
  currentUserId: string;
}

export default function CommunityFeed({ currentUserId }: CommunityFeedProps) {
  const [posts, setPosts] = useState<CommunityProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  
  // Show / Hide Upload Form state
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Form Field states
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [techStackInput, setTechStackInput] = useState("");

  const token = localStorage.getItem("ideacraft_token");

  const fetchFeed = async () => {
    try {
      const response = await fetch("/api/community");
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleLike = async (postId: string) => {
    try {
      const response = await fetch("/api/community/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ postId }),
      });
      const updatedPost = await response.json();
      setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookmark = async (postId: string) => {
    try {
      const response = await fetch("/api/community/bookmark", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ postId }),
      });
      const updatedPost = await response.json();
      setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRate = async (postId: string, score: number) => {
    try {
      const response = await fetch("/api/community/rate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ postId, score }),
      });
      const updatedPost = await response.json();
      setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
      alert(`Voted ${score} stars successfully!`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (postId: string) => {
    const text = commentText[postId];
    if (!text?.trim()) return;

    try {
      const response = await fetch("/api/community/comment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ postId, text }),
      });
      const updatedPost = await response.json();
      setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      console.error(err);
    }
  };

  const handlePublishProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    if (!projectName.trim() || !description.trim() || !githubUrl.trim()) {
      setFormError("Project Name, Description, and GitHub URL are strictly required.");
      setSubmitting(false);
      return;
    }

    // Basic URL validations
    if (!githubUrl.startsWith("http://") && !githubUrl.startsWith("https://")) {
      setFormError("GitHub URL must start with http:// or https://");
      setSubmitting(false);
      return;
    }

    if (demoUrl && !demoUrl.startsWith("http://") && !demoUrl.startsWith("https://")) {
      setFormError("Live Sandbox URL must start with http:// or https://");
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/community/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectName,
          description,
          githubUrl,
          demoUrl,
          techStack: techStackInput,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to publish showcase.");
      }

      // Add new post to top of list
      setPosts((prev) => [data, ...prev]);
      
      // Reset form fields
      setProjectName("");
      setDescription("");
      setGithubUrl("");
      setDemoUrl("");
      setTechStackInput("");
      
      setFormSuccess("Your project showcase was published successfully!");
      setTimeout(() => {
        setShowForm(false);
        setFormSuccess("");
      }, 2000);
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const getAverageRating = (post: CommunityProject) => {
    if (post.ratings.length === 0) return 5.0;
    const total = post.ratings.reduce((sum, r) => sum + r.score, 0);
    return (total / post.ratings.length).toFixed(1);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 h-44 w-44 rounded-full bg-white/10 blur-xl -mr-10 -mt-10" />
        <div className="space-y-2 relative z-10 max-w-xl">
          <h1 className="text-xl md:text-2xl font-bold font-display">Student Showcase Feed</h1>
          <p className="text-indigo-100 text-xs md:text-sm leading-relaxed">
            Browse portfolios uploaded by peer engineers. Check codebases, test live staging environments, and comment constructive criticisms.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="mt-4 md:mt-0 relative z-10 flex items-center space-x-2 bg-white text-indigo-700 px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-indigo-50 active:scale-95 transition-all shadow-sm cursor-pointer border border-transparent"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showForm ? "Cancel Showcase" : "Post Your Project"}</span>
        </button>
      </div>

      {/* Upload Project Form */}
      {showForm && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-3xl mx-auto animate-fade-in space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800/60">
            <Code className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 font-display">Publish New Project Showcase</h2>
          </div>

          {formError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-xs text-emerald-600 dark:text-emerald-400">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handlePublishProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Project Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DeFi Crowdfunding Engine"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Technologies (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. React, Solidity, Tailwind CSS, Hardhat"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  value={techStackInput}
                  onChange={(e) => setTechStackInput(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">High-Impact Summary Description <span className="text-red-500">*</span></label>
              <textarea
                required
                rows={3}
                placeholder="Briefly describe what makes this project spectacular, the problems it solves, and the overall tech stack implementation."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">GitHub Repository URL <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Github className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="url"
                    required
                    placeholder="https://github.com/username/repo"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 pl-10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Live Demo / Sandbox URL (optional)</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="url"
                    placeholder="https://your-sandbox-demo.vercel.app"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 pl-10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-2 cursor-pointer border border-transparent"
              >
                {submitting ? (
                  <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <span>Publish Showcase</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs animate-pulse">Loading showcase feed...</div>
      ) : (
        <div className="space-y-6 max-w-3xl mx-auto">
          {posts.map((post) => {
            const hasLiked = post.likes.includes(currentUserId);
            const hasBookmarked = post.bookmarks.includes(currentUserId);
            const userRating = post.ratings.find((r) => r.userId === currentUserId)?.score || 0;

            return (
              <div
                key={post.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5"
              >
                {/* Creator Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">Published Showcase</span>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">{post.projectName}</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Author: {post.creatorName}</p>
                  </div>

                  <div className="flex items-center space-x-1 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100/30 px-2 py-0.5 rounded text-[10px] font-bold text-amber-600 font-mono">
                    <span>★ {getAverageRating(post)}</span>
                    <span className="text-slate-400 font-normal">({post.ratings.length})</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{post.description}</p>

                {/* Tech Badges */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {post.techStack.map((tech, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-950 text-slate-500 font-mono text-[9px] border border-slate-100 dark:border-slate-800/60">
                      {tech}
                    </span>
                  ))}
                </div>

                {/* GitHub & Demo Links */}
                <div className="flex space-x-3 text-xs pt-1">
                  <a
                    href={post.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 font-bold text-slate-700 dark:text-slate-300 hover:underline"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Repository</span>
                  </a>

                  {post.demoUrl && (
                    <a
                      href={post.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 font-bold text-indigo-500 hover:underline"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Live Sandbox</span>
                    </a>
                  )}
                </div>

                {/* Interaction Actions */}
                <div className="flex items-center justify-between border-t border-b border-slate-50 dark:border-slate-800/50 py-3 text-xs text-slate-500">
                  <div className="flex items-center space-x-6">
                    {/* Like */}
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center space-x-1.5 hover:text-red-500 transition-colors cursor-pointer ${hasLiked ? "text-red-500 font-bold" : ""}`}
                    >
                      <Heart className={`h-4.5 w-4.5 ${hasLiked ? "fill-red-500" : ""}`} />
                      <span>{post.likes.length} Likes</span>
                    </button>

                    {/* Bookmark */}
                    <button
                      onClick={() => handleBookmark(post.id)}
                      className={`flex items-center space-x-1.5 hover:text-indigo-500 transition-colors cursor-pointer ${hasBookmarked ? "text-indigo-500 font-bold" : ""}`}
                    >
                      <Bookmark className={`h-4.5 w-4.5 ${hasBookmarked ? "fill-indigo-500" : ""}`} />
                      <span>{hasBookmarked ? "Saved" : "Bookmark"}</span>
                    </button>
                  </div>

                  {/* Interactive Stars Rating */}
                  <div className="flex items-center space-x-1">
                    <span className="text-[10px] text-slate-400 mr-1.5 font-medium">Rate Project:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRate(post.id, star)}
                        className="hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star className={`h-4.5 w-4.5 ${star <= userRating ? "text-amber-400 fill-amber-400" : "text-slate-200"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comments List */}
                <div className="space-y-3">
                  {post.comments.map((comm) => (
                    <div key={comm.id} className="bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/40 p-3 rounded-xl flex items-start space-x-3 text-xs">
                      <div className="h-6 w-6 rounded-md bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">
                        {comm.userName.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                           <span className="font-bold text-slate-700 dark:text-slate-300">{comm.userName}</span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(comm.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{comm.text}</p>
                      </div>
                    </div>
                  ))}

                  {/* Comment Input */}
                  <div className="flex items-center space-x-2 pt-2 text-xs">
                    <input
                      type="text"
                      className="flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      placeholder="Leave constructive feedback..."
                      value={commentText[post.id] || ""}
                      onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && handleCommentSubmit(post.id)}
                    />
                    <button
                      onClick={() => handleCommentSubmit(post.id)}
                      className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {posts.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <MessageSquare className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">No showcase portfolios have been published yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
