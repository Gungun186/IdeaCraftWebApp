import React, { useState } from "react";
import { User, Badge, Certificate, Project } from "../types";
import { Edit2, Check, Award, BookOpen, Flame, Compass, Calendar, Code, Plus, Star, Sparkles, MessageSquare, ArrowRight } from "lucide-react";

interface DashboardProps {
  user: User;
  onUpdateProfile: (updatedUser: User) => void;
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export default function Dashboard({ user, onUpdateProfile, projects, onSelectProject }: DashboardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [college, setCollege] = useState(user.college);
  const [branch, setBranch] = useState(user.branch);
  const [year, setYear] = useState(user.year);
  const [skills, setSkills] = useState(user.skills.join(", "));
  const [interests, setInterests] = useState(user.interests.join(", "));
  const [saving, setSaving] = useState(false);

  // Real-time developer activity logs
  const [logHoursInput, setLogHoursInput] = useState<string>("");
  const [loggingHours, setLoggingHours] = useState(false);
  const [logError, setLogError] = useState("");

  const weeklyHours = user.weeklyHours || [0, 0, 0, 0, 0, 0, 0];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const enrolledProjects = projects.filter((p) => user.enrolledProjectIds.includes(p.id));

  const handleLogHours = async (e: React.FormEvent) => {
    e.preventDefault();
    const hoursNum = parseFloat(logHoursInput);
    if (isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 24) {
      setLogError("Hours must be between 0 and 24");
      return;
    }
    setLoggingHours(true);
    setLogError("");
    try {
      const token = localStorage.getItem("ideacraft_token");
      const response = await fetch("/api/user/log-hours", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hours: hoursNum }),
      });
      const data = await response.json();
      if (response.ok) {
        onUpdateProfile(data);
        setLogHoursInput("");
      } else {
        setLogError(data.error || "Failed to log developer hours");
      }
    } catch (err) {
      console.error(err);
      setLogError("Could not connect to server.");
    } finally {
      setLoggingHours(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("ideacraft_token");
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          college,
          branch,
          year,
          skills,
          interests,
        }),
      });

      const updatedUser = await response.json();
      if (response.ok) {
        onUpdateProfile(updatedUser);
        setIsEditing(false);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Cover */}
      <div className="relative h-44 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl overflow-hidden shadow-sm flex items-end p-8">
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px]" />
        <div className="relative flex items-center space-x-6 z-10">
          <div className="h-20 w-20 rounded-2xl bg-white text-indigo-600 font-bold font-display text-3xl flex items-center justify-center border-4 border-white shadow-md">
            {user.fullName.charAt(0)}
          </div>
          <div className="text-white">
            <h1 className="text-2xl font-bold font-display">{user.fullName}</h1>
            <p className="text-indigo-100 text-xs font-mono">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card & Details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm h-fit">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold font-display text-slate-900 dark:text-white">Student Blueprint</h2>
            <button
              onClick={() => {
                if (isEditing) handleSave();
                else setIsEditing(true);
              }}
              disabled={saving}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 text-xs font-medium flex items-center space-x-1 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              {isEditing ? (
                <>
                  <Check className="h-3.5 w-3.5 text-green-500" />
                  <span>Save</span>
                </>
              ) : (
                <>
                  <Edit2 className="h-3.5 w-3.5" />
                  <span>Edit Profile</span>
                </>
              )}
            </button>
          </div>

          {isEditing ? (
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-slate-900 dark:text-white"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">College</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-slate-900 dark:text-white"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Branch</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-slate-900 dark:text-white"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Year of Study</label>
                <select
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-slate-900 dark:text-white"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-slate-900 dark:text-white"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Interests (comma separated)</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-slate-900 dark:text-white"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800/50 pb-3">
                <div className="text-xs text-slate-400">College</div>
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">{user.college}</div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 dark:border-slate-800/50 pb-3">
                <div>
                  <div className="text-xs text-slate-400">Branch</div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">{user.branch}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Class Year</div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5">{user.year}</div>
                </div>
              </div>

              <div className="border-b border-slate-100 dark:border-slate-800/50 pb-3">
                <div className="text-xs text-slate-400 mb-2">Technical Capabilities</div>
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.map((skill, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-medium border border-indigo-100 dark:border-indigo-900/30">
                      {skill}
                    </span>
                  ))}
                  {user.skills.length === 0 && <span className="text-slate-400 text-xs">No skills listed yet</span>}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-2">Primary Domains</div>
                <div className="flex flex-wrap gap-1.5">
                  {user.interests.map((interest, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 font-mono text-[10px] font-medium border border-purple-100 dark:border-purple-900/30">
                      {interest}
                    </span>
                  ))}
                  {user.interests.length === 0 && <span className="text-slate-400 text-xs">No interests listed yet</span>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bento Grid Analytics & Badges */}
        <div className="lg:col-span-2 space-y-8">
          {/* Top Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex items-center space-x-3 shadow-sm">
              <div className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-orange-500">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Day Streak</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-display">{user.streak} Days</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex items-center space-x-3 shadow-sm">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">In Progress</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-display">{user.enrolledProjectIds.length} Builds</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex items-center space-x-3 shadow-sm">
              <div className="p-2.5 rounded-xl bg-green-50 dark:bg-green-950/30 text-green-500">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Completed</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-display">{user.completedProjectIds.length} Projects</div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex items-center space-x-3 shadow-sm">
              <div className="p-2.5 rounded-xl bg-pink-50 dark:bg-pink-950/30 text-pink-500">
                <Star className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Total Score</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-display">{user.streak * 120 + user.completedProjectIds.length * 400} XP</div>
              </div>
            </div>
          </div>

          {/* Your Enrolled Blueprints (AI Mentored) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <span>Enrolled Blueprints & AI Mentoring</span>
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">Resume your progress or chat directly with your dedicated AI doubts mentor</p>
              </div>
              <span className="text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-mono px-2 py-0.5 rounded-md font-medium border border-indigo-100 dark:border-indigo-900/30">
                Active: {enrolledProjects.length}
              </span>
            </div>

            {enrolledProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {enrolledProjects.map((project) => (
                  <div
                    key={project.id}
                    className="group border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl p-4 transition-all duration-200 hover:border-indigo-200 dark:hover:border-indigo-900/40 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className={`text-[10px] font-semibold font-mono px-2 py-0.5 rounded-full ${
                          project.difficulty === "Beginner"
                            ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                            : project.difficulty === "Intermediate"
                            ? "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400"
                            : "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400"
                        }`}>
                          {project.difficulty}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{project.duration}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">{project.name}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{project.description}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {project.techStack.map((tech, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800/60 font-mono text-[9px]">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 text-slate-400 text-[10px]">
                        <MessageSquare className="h-3 w-3 text-indigo-500" />
                        <span className="font-mono text-indigo-500 font-semibold">AI Mentor Ready</span>
                      </div>
                      <button
                        onClick={() => onSelectProject(project)}
                        className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] transition-colors flex items-center space-x-1 cursor-pointer"
                      >
                        <span>Open Syllabus & Mentor</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-slate-50/50 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
                <p className="text-xs text-slate-400">You are not enrolled in any blueprints yet.</p>
                <p className="text-[11px] text-slate-500">Go to the <span className="font-semibold text-indigo-500">Syllabus Catalog</span> or query the <span className="font-semibold text-purple-500">AI Director Bot</span> to find your first technical build!</p>
              </div>
            )}
          </div>

          {/* Graphical Analytics Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Active Velocity</h3>
                <p className="text-slate-400 text-xs mt-0.5">Hours logged developing your curated milestones in real-time</p>
              </div>
              
              {/* Micro-form to log hours */}
              <form onSubmit={handleLogHours} className="flex items-center space-x-2 shrink-0">
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  required
                  placeholder="Hours"
                  value={logHoursInput}
                  onChange={(e) => setLogHoursInput(e.target.value)}
                  className="w-16 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-1.5 text-center text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={loggingHours}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold font-display shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  {loggingHours ? "Logging..." : "Log Hours"}
                </button>
              </form>
            </div>

            {logError && (
              <p className="text-[11px] text-red-500 font-medium">{logError}</p>
            )}

            {/* Native Clean SVG Bar Chart */}
            <div className="relative h-44 w-full">
              <svg className="h-full w-full" viewBox="0 0 500 150">
                {/* Guideline lines */}
                <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/50" />
                <line x1="0" y1="70" x2="500" y2="70" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/50" />
                <line x1="0" y1="120" x2="500" y2="120" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/50" />

                {weeklyHours.map((hours, index) => {
                  const x = 30 + index * 65;
                  const maxHours = Math.max(...weeklyHours, 8);
                  const height = (hours / maxHours) * 110;
                  const y = 120 - height;
                  return (
                    <g key={index} className="group">
                      {/* Bar */}
                      <rect
                        x={x}
                        y={y}
                        width="30"
                        height={height}
                        rx="4"
                        className="fill-indigo-500 hover:fill-indigo-600 dark:fill-indigo-600 dark:hover:fill-indigo-500 transition-colors duration-200"
                      />
                      {/* Hours text tooltip */}
                      <text
                        x={x + 15}
                        y={y - 8}
                        textAnchor="middle"
                        className="font-mono text-[9px] fill-slate-500 dark:fill-slate-400 font-semibold"
                      >
                        {hours}h
                      </text>
                      {/* Day Label */}
                      <text
                        x={x + 15}
                        y="138"
                        textAnchor="middle"
                        className="font-mono text-[10px] fill-slate-400 dark:fill-slate-500"
                      >
                        {days[index]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Badges & Accomplishments */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
              <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white mb-4">Aura Achievements ({user.badges.length})</h3>
              <div className="space-y-3.5">
                {user.badges.map((badge, idx) => (
                  <div key={idx} className="flex items-center space-x-3.5 p-2 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
                    <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500 text-sm font-bold flex-shrink-0">
                      {badge.icon === "compass" ? "🧭" : badge.icon === "hammer" ? "🔨" : badge.icon === "award" ? "🏆" : "☁️"}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{badge.title}</div>
                      <div className="text-[10px] text-slate-400">{badge.description}</div>
                    </div>
                  </div>
                ))}
                {user.badges.length === 0 && <p className="text-xs text-slate-400">Enroll and build projects to unlock custom platform badges.</p>}
              </div>
            </div>

            {/* Certificates */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
              <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white mb-4">Verifiable Credentials</h3>
              <div className="space-y-3">
                {user.certificates.map((cert, idx) => (
                  <div key={idx} className="p-3 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl relative overflow-hidden">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{cert.projectName}</div>
                    <div className="text-[9px] text-slate-400 mt-1">Issued: {cert.issuedAt}</div>
                    <div className="text-[9px] text-indigo-600 dark:text-indigo-400 font-mono mt-1 font-semibold">{cert.credentialId}</div>
                    <div className="absolute right-3 top-3 text-lg">🛡️</div>
                  </div>
                ))}
                {user.certificates.length === 0 && (
                  <div className="text-center py-6">
                    <Award className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">Finish and publish an enrolled project roadmap to generate your authentic state credentials.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
