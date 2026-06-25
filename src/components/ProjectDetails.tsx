import React, { useState, useEffect } from "react";
import { Project, User, RoadmapDay, CareerDocs, PatentDocs } from "../types";
import { BookOpen, Calendar, HelpCircle, Code, ShieldAlert, Sparkles, Send, Award, Upload, ArrowLeft, CheckCircle, Lightbulb, FileText, Globe, Heart, MessageSquare } from "lucide-react";

interface ProjectDetailsProps {
  project: Project;
  user: User;
  onBack: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

export default function ProjectDetails({ project, user, onBack, onUpdateUser }: ProjectDetailsProps) {
  const [activeTab, setActiveTab] = useState<"roadmap" | "mentor" | "career" | "patent" | "community">("roadmap");
  const [roadmap, setRoadmap] = useState<RoadmapDay[]>([]);
  const [loadingRoadmap, setLoadingRoadmap] = useState(true);

  // AI Mentor state
  const [mentorQuery, setMentorQuery] = useState("");
  const [mentorResponse, setMentorResponse] = useState<any>(null);
  const [loadingMentor, setLoadingMentor] = useState(false);

  // Career Center state
  const [careerDocs, setCareerDocs] = useState<CareerDocs | null>(null);
  const [loadingCareer, setLoadingCareer] = useState(false);

  // Research Patent state
  const [patentDocs, setPatentDocs] = useState<PatentDocs | null>(null);
  const [loadingPatent, setLoadingPatent] = useState(false);

  // Community discussion state
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [rating, setRating] = useState(5);
  const [publishing, setPublishing] = useState(false);

  // Roadmap completion state
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<number, number>>({});
  const [quizResults, setQuizResults] = useState<Record<number, boolean>>({});

  const token = localStorage.getItem("ideacraft_token");

  useEffect(() => {
    // Fetch Roadmap Days
    const fetchRoadmap = async () => {
      try {
        const response = await fetch(`/api/projects/roadmap/${project.id}`);
        const data = await response.json();
        setRoadmap(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingRoadmap(false);
      }
    };
    fetchRoadmap();
  }, [project.id]);

  // COMPLETE MILESTONE DAY
  const handleCompleteDay = async (dayNumber: number) => {
    try {
      const response = await fetch("/api/projects/complete-day", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const updatedUser = await response.json();
      if (response.ok) {
        onUpdateUser(updatedUser);
        alert(`Milestone Day ${dayNumber} logged successfully! Your learning streak advanced!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // COMPLETE ENTIRE PROJECT & CLAIM CERTIFICATE
  const handleCompleteProject = async () => {
    try {
      const response = await fetch("/api/projects/complete-project", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectId: project.id, projectName: project.name }),
      });
      const updatedUser = await response.json();
      if (response.ok) {
        onUpdateUser(updatedUser);
        alert(`Congratulations! You have completed "${project.name}" and earned your verifiable Certificate!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ASK AI MENTOR
  const handleAskMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorQuery.trim()) return;

    setLoadingMentor(true);
    setMentorResponse(null);
    try {
      const response = await fetch("/api/ai/mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: mentorQuery,
          projectName: project.name,
          techStack: project.techStack,
        }),
      });
      const data = await response.json();
      setMentorResponse(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMentor(false);
    }
  };

  // GENERATE CAREER CENTER ARTIFACTS
  const handleGenerateCareerDocs = async () => {
    setLoadingCareer(true);
    try {
      const response = await fetch("/api/career/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectName: project.name, techStack: project.techStack }),
      });
      const data = await response.json();
      setCareerDocs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCareer(false);
    }
  };

  // GENERATE PATENT & PUBLICATION SCHEMATICS
  const handleGeneratePatentDocs = async () => {
    setLoadingPatent(true);
    try {
      const response = await fetch("/api/patent/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectName: project.name, techStack: project.techStack }),
      });
      const data = await response.json();
      setPatentDocs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPatent(false);
    }
  };

  // SUBMIT PROJECT TO THE COMMUNITY SHOWCASE
  const handlePublishToCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUrl) {
      alert("GitHub Repository URL is required to publish.");
      return;
    }

    setPublishing(true);
    try {
      const response = await fetch("/api/community/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectName: project.name,
          description: project.description,
          githubUrl,
          demoUrl,
          techStack: project.techStack,
        }),
      });

      if (response.ok) {
        alert("Awesome! Your project was published successfully on the IdeaCraft Showcase feed!");
        setGithubUrl("");
        setDemoUrl("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPublishing(false);
    }
  };

  const handleQuizSelection = (dayIdx: number, optIdx: number) => {
    setSelectedQuizAnswers((prev) => ({ ...prev, [dayIdx]: optIdx }));
  };

  const handleCheckQuiz = (dayIdx: number, correctIdx: number) => {
    const selected = selectedQuizAnswers[dayIdx];
    const isCorrect = selected === correctIdx;
    setQuizResults((prev) => ({ ...prev, [dayIdx]: isCorrect }));
  };

  const isEnrolled = user.enrolledProjectIds.includes(project.id);
  const isCompleted = user.completedProjectIds.includes(project.id);

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Catalog</span>
        </button>

        <div className="flex items-center space-x-3">
          {isCompleted ? (
            <span className="px-3 py-1 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 font-bold text-xs border border-green-200 dark:border-green-900/40 rounded-lg flex items-center space-x-1">
              <CheckCircle className="h-3.5 w-3.5" />
              <span>Verifiably Completed</span>
            </span>
          ) : isEnrolled ? (
            <button
              onClick={handleCompleteProject}
              className="px-3.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Mark Project as Completed
            </button>
          ) : (
            <span className="text-xs text-slate-400">Enroll from catalog to trigger interactive modules</span>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl h-fit space-y-6 shadow-sm">
          <div>
            <span className="text-[10px] font-mono font-semibold text-indigo-500 uppercase tracking-widest">{project.difficulty}</span>
            <h2 className="text-sm font-bold font-display text-slate-900 dark:text-white mt-1 leading-normal">{project.name}</h2>
          </div>

          <div className="space-y-1 text-xs">
            <button
              onClick={() => setActiveTab("roadmap")}
              className={`w-full text-left p-3 rounded-xl font-medium flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "roadmap" ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Calendar className="h-4 w-4" />
              <span>Roadmap & Exercises</span>
            </button>

            <button
              onClick={() => setActiveTab("mentor")}
              className={`w-full text-left p-3 rounded-xl font-medium flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "mentor" ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Sparkles className="h-4 w-4" />
              <span>AI Doubts Mentor</span>
            </button>

            <button
              onClick={() => setActiveTab("career")}
              className={`w-full text-left p-3 rounded-xl font-medium flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "career" ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <FileText className="h-4 w-4" />
              <span>Career Center</span>
            </button>

            <button
              onClick={() => setActiveTab("patent")}
              className={`w-full text-left p-3 rounded-xl font-medium flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "patent" ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Lightbulb className="h-4 w-4" />
              <span>Research & Patent Hub</span>
            </button>

            <button
              onClick={() => setActiveTab("community")}
              className={`w-full text-left p-3 rounded-xl font-medium flex items-center space-x-2.5 transition-colors cursor-pointer ${activeTab === "community" ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"}`}
            >
              <Globe className="h-4 w-4" />
              <span>Publish Showcase</span>
            </button>
          </div>
        </div>

        {/* Action Column Container */}
        <div className="lg:col-span-3">
          {/* TAB 1: ROADMAP */}
          {activeTab === "roadmap" && (
            <div className="space-y-6">
              {/* Project Intro Overview */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Curated Syllabus Overview</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{project.overview}</p>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Prerequisites:</span>
                    <ul className="list-disc list-inside text-slate-500 mt-1 space-y-0.5">
                      {project.prerequisites.map((prereq, idx) => (
                        <li key={idx}>{prereq}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium">Standard Datasets:</span>
                    <ul className="list-disc list-inside text-slate-500 mt-1 space-y-0.5">
                      {project.datasets?.map((ds, idx) => (
                        <li key={idx} className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400">{ds}</li>
                      )) || <li>Synthesized mock environments</li>}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Roadmap Milestones list */}
              {loadingRoadmap ? (
                <div className="text-center py-12 text-slate-400 text-xs animate-pulse">Loading roadmap milestones...</div>
              ) : (
                <div className="space-y-6">
                  {roadmap.map((day, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5 relative">
                      <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800/50 pb-3">
                        <div className="flex items-center space-x-3">
                          <span className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center justify-center font-mono">
                            D{day.day}
                          </span>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 font-display">{day.title}</h4>
                        </div>
                        {isEnrolled && (
                          <button
                            onClick={() => handleCompleteDay(day.day)}
                            className="px-2.5 py-1 text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-md transition-colors cursor-pointer"
                          >
                            Mark Completed
                          </button>
                        )}
                      </div>

                      {/* Day Tasks */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                        <div className="space-y-2">
                          <span className="font-semibold text-slate-500">Core Lectures & Theory:</span>
                          <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-1">
                            {day.topics.map((t, tIdx) => (
                              <li key={tIdx}>{t}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <span className="font-semibold text-slate-500">Active Lab Exercises:</span>
                          <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-1">
                            {day.tasks.map((task, taskIdx) => (
                              <li key={taskIdx}>{task}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Interactive Quiz Section */}
                      <div className="bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60 space-y-3 text-xs">
                        <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1">
                          <HelpCircle className="h-4 w-4 text-indigo-500" />
                          <span>Interactive Checkpoint Quiz</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed">{day.quiz.question}</p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                          {day.quiz.options.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              onClick={() => handleQuizSelection(idx, oIdx)}
                              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer text-xs ${selectedQuizAnswers[idx] === oIdx ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 font-semibold" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50"}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>

                        <div className="flex justify-between items-center pt-2">
                          <button
                            onClick={() => handleCheckQuiz(idx, day.quiz.answerIndex)}
                            disabled={selectedQuizAnswers[idx] === undefined}
                            className="px-3 py-1.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-semibold text-[11px] rounded transition-colors disabled:opacity-40 cursor-pointer"
                          >
                            Validate Solution
                          </button>

                          {quizResults[idx] !== undefined && (
                            <span className={`text-[11px] font-bold ${quizResults[idx] ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                              {quizResults[idx] ? "✓ Correct Answer!" : "✗ Try again!"}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Assignment */}
                      <div className="bg-indigo-50/20 dark:bg-indigo-950/10 p-3.5 rounded-xl border border-indigo-100/30 text-xs">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">Assignment Deliverable:</span>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">{day.assignment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AI MENTOR */}
          {activeTab === "mentor" && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center space-x-2 text-indigo-500">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                  <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Fireside Developer Mentorship</h3>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Stuck on an index error or configuration anomaly? Ask your AI Mentor. It provides deep conceptual theory, complete clean source codes, and helpful debugging guidelines.
                </p>

                <form onSubmit={handleAskMentor} className="space-y-3 pt-2">
                  <textarea
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. 'Explain the standard structure for standard GridSearchCV parameter maps in random forest.'"
                    value={mentorQuery}
                    onChange={(e) => setMentorQuery(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loadingMentor || !mentorQuery.trim()}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center space-x-2 cursor-pointer"
                    >
                      {loadingMentor ? (
                        <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                      ) : (
                        <>
                          <span>Submit Question</span>
                          <Send className="h-3 w-3" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Mentor Response */}
              {mentorResponse && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5 text-xs">
                  <div className="space-y-2">
                    <span className="font-bold text-slate-800 dark:text-slate-200">Conceptual Explanation:</span>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-950/30 p-3 rounded-lg border border-slate-100 dark:border-slate-800/60">
                      {mentorResponse.explanation}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="font-bold text-slate-800 dark:text-slate-200">Optimal Implementation Blueprint:</span>
                    <pre className="p-4 bg-slate-900 text-indigo-300 rounded-xl overflow-x-auto font-mono text-[11px] leading-relaxed border border-slate-950">
                      <code>{mentorResponse.code}</code>
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Best Practices Checklist:</span>
                      <div className="p-3 bg-green-50/30 dark:bg-green-950/10 border border-green-100/40 dark:border-green-900/20 rounded-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                        {mentorResponse.bestPractices}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Debugging Checklist:</span>
                      <div className="p-3 bg-amber-50/30 dark:bg-amber-950/10 border border-amber-100/40 dark:border-amber-900/20 rounded-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                        {mentorResponse.debuggingTips}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CAREER CENTER */}
          {activeTab === "career" && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center space-x-2 text-indigo-500">
                  <Award className="h-5 w-5 animate-pulse" />
                  <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Active Career Showcase Engine</h3>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Turn your completed codebase into resume and portfolio credentials. Click below to trigger AI generations for readmes, LinkedIn bullet points, slide structure presentation outlines, and common interview questions.
                </p>

                <button
                  onClick={handleGenerateCareerDocs}
                  disabled={loadingCareer}
                  className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors flex items-center space-x-2 cursor-pointer"
                >
                  {loadingCareer ? (
                    <>
                      <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                      <span>Forging Developer Deliverables...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-indigo-400" />
                      <span>One-Click Career Generation</span>
                    </>
                  )}
                </button>
              </div>

              {careerDocs && (
                <div className="space-y-6 text-xs">
                  {/* Readme and linkedin */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Production GitHub README:</span>
                      <pre className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl overflow-x-auto border border-slate-100 dark:border-slate-800 font-mono text-[10px] leading-relaxed max-h-60">
                        {careerDocs.readme}
                      </pre>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">LinkedIn Announcement Copy:</span>
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed max-h-60 overflow-y-auto">
                        {careerDocs.linkedinDescription}
                      </div>
                    </div>
                  </div>

                  {/* Resume bullet points */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
                    <span className="font-bold text-slate-800 dark:text-slate-200">STAR Resume Accomplishments (High Impact):</span>
                    <ul className="list-disc list-inside space-y-2 text-slate-500 leading-relaxed pl-1">
                      {careerDocs.resumeBullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Slide presentation structure */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Slide Deck Presentation (PPT Outline):</span>
                      <pre className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap font-sans">
                        {careerDocs.pptOutline}
                      </pre>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Behavioral & Technical Interview Qs:</span>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {careerDocs.interviewQuestions.map((q, idx) => (
                          <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-xl leading-relaxed">
                            {q}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PATENT HUB */}
          {activeTab === "patent" && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center space-x-2 text-indigo-500">
                  <Lightbulb className="h-5 w-5 animate-pulse" />
                  <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Research Publication & Intellectual Property (IP) Hub</h3>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Your academic project can be turned into a published research paper or patent. Click to draft patent claims, identify novelty innovation hooks, check standard IEEE formatting checklists, and explore licensing startup commercialization options.
                </p>

                <button
                  onClick={handleGeneratePatentDocs}
                  disabled={loadingPatent}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center space-x-2 cursor-pointer"
                >
                  {loadingPatent ? (
                    <>
                      <span className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                      <span>Orchestrating Patent Novelties...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-indigo-200" />
                      <span>Draft Publication & Patent Guidelines</span>
                    </>
                  )}
                </button>
              </div>

              {patentDocs && (
                <div className="space-y-6 text-xs">
                  {/* Research Paper & Patent guidelines */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">IEEE Research Publication Blueprint:</span>
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed max-h-60 overflow-y-auto">
                        {patentDocs.researchGuide}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Draft Patent Claims Specifications:</span>
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed max-h-60 overflow-y-auto">
                        {patentDocs.patentGuide}
                      </div>
                    </div>
                  </div>

                  {/* Checklist & novel tips */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Journal Publication Checklist:</span>
                      <ul className="list-disc list-inside space-y-1.5 text-slate-500 pl-1 leading-relaxed">
                        {patentDocs.publicationChecklist.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Novelty Upgrades for Patent Filing:</span>
                      <ul className="list-disc list-inside space-y-1.5 text-slate-500 pl-1 leading-relaxed">
                        {patentDocs.innovationTips.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Commercialization & IP guidelines */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">IP Protection and Public Commits:</span>
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed">
                        {patentDocs.ipAwareness}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Licensing and Startup Commercialization:</span>
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed">
                        {patentDocs.commercializationSuggestions}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PUBLISH / COMMUNITY SHOWCASE */}
          {activeTab === "community" && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4 text-xs">
                <div className="flex items-center space-x-2 text-indigo-500">
                  <Upload className="h-5 w-5 animate-pulse" />
                  <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">IdeaCraft Peer Showcase</h3>
                </div>
                <p className="text-slate-500 leading-relaxed">
                  Finished polishing your local sandbox codes? Publish your GitHub repositories and interact with comments, bookmarks, and star reviews left by your fellow student engineers.
                </p>

                <form onSubmit={handlePublishToCommunity} className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">GitHub Repository URL</label>
                      <input
                        type="url"
                        required
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                        placeholder="https://github.com/my-profile/my-repo"
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Interactive Demo URL (Optional)</label>
                      <input
                        type="url"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                        placeholder="https://my-demo-link.xyz"
                        value={demoUrl}
                        onChange={(e) => setDemoUrl(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-400 font-semibold">Self Assessment:</span>
                      <select
                        className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-[11px] text-slate-700 dark:text-slate-300"
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (Perfect)</option>
                        <option value={4}>⭐⭐⭐⭐ (High Quality)</option>
                        <option value={3}>⭐⭐⭐ (Functional)</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={publishing || !githubUrl}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      {publishing ? "Publishing Showcase..." : "Publish to Feed"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
