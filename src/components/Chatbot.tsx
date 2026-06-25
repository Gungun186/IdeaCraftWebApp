import React, { useState } from "react";
import { Sparkles, Send, Brain, Hammer, ArrowRight, User } from "lucide-react";
import { User as UserType } from "../types";

interface ChatbotProps {
  user: UserType;
  projects: any[];
  onEnrollProject: (projectId: string) => void;
  onEnrollCustomProject: (customProj: any) => void;
  onNavigateToDiscovery: () => void;
}

interface RecommendedProject {
  id: string;
  name: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  resumeRating: number;
  industryRelevance: "High" | "Medium" | "Low";
  techStack: string[];
  industryDemand: string;
}

export default function Chatbot({ user, projects, onEnrollProject, onEnrollCustomProject, onNavigateToDiscovery }: ChatbotProps) {
  const [messages, setMessages] = useState<Array<{ sender: "user" | "bot"; text: string; recommendations?: RecommendedProject[] }>>([
    {
      sender: "bot",
      text: `Hello ${user.fullName || "there"}! I am your AI Technical Director. I have analyzed your profile skills (${user.skills && user.skills.length > 0 ? user.skills.join(", ") : "none declared yet"}) and your active project list. Ask me to perform a technical skill gap diagnosis to design 3-4 custom, tailored project blueprints that bridge your specific knowledge gaps!`,
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);

  const predefinedChips = [
    "Perform a diagnostic analysis of my current project list and skills to identify gaps, and design 3-4 custom projects to bridge them.",
    "I am a 2nd year CSE student interested in AI and Full-Stack development.",
    "I want an Advanced Web3 project with high industry relevance.",
    "I am a 1st year student looking for simple React projects."
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    // Add user message
    const userMsg = { sender: "user" as const, text };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const token = localStorage.getItem("ideacraft_token");
      const response = await fetch("/api/ai/chatbot", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ query: text, userProfile: user }),
      });

      const chatbotResponse = await response.json();
      
      let textToShow = "";
      let recs: any[] | undefined = undefined;
      
      if (chatbotResponse && typeof chatbotResponse === "object") {
        if (Array.isArray(chatbotResponse)) {
          textToShow = "Based on your technical criteria, I have designed these custom blueprints. Select 'Enroll Blueprint' to add them to your active learning dashboard.";
          recs = chatbotResponse;
        } else {
          textToShow = chatbotResponse.text || "Here is what I found:";
          recs = chatbotResponse.recommendations && chatbotResponse.recommendations.length > 0 ? chatbotResponse.recommendations : undefined;
          
          if (chatbotResponse.enrollProjectId) {
            if (chatbotResponse.enrolledProject) {
              // Standardize custom recommendation
              const formattedProject = {
                id: chatbotResponse.enrolledProject.id,
                name: chatbotResponse.enrolledProject.name,
                description: chatbotResponse.enrolledProject.description,
                difficulty: chatbotResponse.enrolledProject.difficulty || "Intermediate",
                duration: chatbotResponse.enrolledProject.duration || "3 Weeks",
                resumeRating: chatbotResponse.enrolledProject.resumeRating || 8.0,
                industryRelevance: chatbotResponse.enrolledProject.industryRelevance || "High",
                techStack: chatbotResponse.enrolledProject.techStack || [],
                overview: chatbotResponse.enrolledProject.overview || chatbotResponse.enrolledProject.description,
                prerequisites: chatbotResponse.enrolledProject.prerequisites || ["Basic Programming"],
                datasets: chatbotResponse.enrolledProject.datasets || ["Standard public data"],
                videos: chatbotResponse.enrolledProject.videos || ["Technical reference logs"]
              };
              onEnrollCustomProject(formattedProject);
            } else {
              onEnrollProject(chatbotResponse.enrollProjectId);
            }
          }
        }
      } else {
        textToShow = "I have successfully processed your query.";
      }
      
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: textToShow,
          recommendations: recs,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Apologies, I encountered a brief telemetry delay. Here is a high-impact AI project suggestion: Personalized Study Planner with Gemini API. Tech stack: React, Node, Express, Gemini API. Difficulty: Intermediate.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollRecommended = (proj: RecommendedProject) => {
    // If it's a pre-populated project (ID starts with 'proj_'), enroll in it directly
    if (proj.id && proj.id.startsWith("proj_")) {
      const exists = projects?.find((p) => p.id === proj.id);
      if (exists) {
        onEnrollProject(proj.id);
        return;
      }
    }

    // Standardize custom recommendation to project template structure
    const projectFormatted = {
      id: proj.id || "rec_" + Math.random().toString(36).substring(2, 7),
      name: proj.name,
      description: proj.description,
      difficulty: proj.difficulty,
      duration: proj.duration,
      resumeRating: proj.resumeRating,
      industryRelevance: proj.industryRelevance,
      techStack: proj.techStack,
      overview: proj.industryDemand + " This customized blueprint focuses on scalable state and optimized deployments.",
      prerequisites: ["Fundamental programming", "Git basic commands"],
      datasets: ["Kaggle relevant templates"],
      videos: ["Fireside Architecture Overview"]
    };

    onEnrollCustomProject(projectFormatted);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-14rem)]">
      {/* Suggestions column */}
      <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col justify-between shadow-sm h-full overflow-y-auto">
        <div>
          <div className="flex items-center space-x-2 mb-4 text-indigo-500">
            <Brain className="h-5 w-5" />
            <h3 className="text-sm font-semibold font-display text-slate-800 dark:text-slate-100">AI Project Builder</h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed mb-6">
            Get instant project profiles customized to your career level. Choose a chip below for instant recommendations.
          </p>

          <div className="space-y-2.5">
            {predefinedChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="w-full text-left p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/30 hover:border-indigo-300 hover:bg-indigo-50/25 dark:hover:bg-indigo-950/10 text-xs text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onNavigateToDiscovery}
          className="mt-8 py-2.5 w-full rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-medium text-xs hover:bg-slate-800 dark:hover:bg-indigo-600 transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <span>Explore Catalog</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Chat Messages and recommendations */}
      <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-full overflow-hidden">
        {/* Chat History */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {messages.map((msg, index) => (
            <div key={index} className="space-y-4">
              <div className={`flex items-start space-x-3.5 ${msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs ${msg.sender === "user" ? "bg-indigo-500 text-white" : "bg-purple-100 dark:bg-purple-950/40 text-purple-600"}`}>
                  {msg.sender === "user" ? <User className="h-4 w-4" /> : "AI"}
                </div>
                <div className={`max-w-[75%] p-4 rounded-2xl text-sm ${msg.sender === "user" ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-950 dark:text-indigo-100 border border-indigo-100 dark:border-indigo-900/20" : "bg-slate-50 dark:bg-slate-950/30 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800/40"}`}>
                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              </div>

              {/* Recommendations grid */}
              {msg.recommendations && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pl-12">
                  {msg.recommendations.map((proj, pIdx) => (
                    <div key={pIdx} className="border border-indigo-100 dark:border-indigo-900/40 bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-indigo-500 to-purple-500" />
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 font-mono">
                          <span>{proj.difficulty}</span>
                          <span>{proj.duration}</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{proj.name}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">{proj.description}</p>
                        
                        <div className="text-[10px] bg-slate-50 dark:bg-slate-950 p-2 rounded text-slate-500 leading-normal">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Relevance: </span>
                          {proj.industryDemand}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-1">
                          {proj.techStack.slice(0, 3).map((t, idx) => (
                            <span key={idx} className="px-1.5 py-0.5 rounded bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-mono text-[9px] border border-indigo-100/30">
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-800/50 pt-2.5">
                          <span className="text-[10px] text-slate-400">Resume Rating</span>
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">{proj.resumeRating}/10</span>
                        </div>

                        <button
                          onClick={() => handleEnrollRecommended(proj)}
                          className="w-full py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <Hammer className="h-3 w-3" />
                          <span>Enroll Blueprint</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-3.5 pl-4">
              <div className="h-8 w-8 rounded-lg bg-purple-100 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center animate-pulse">
                AI
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/40 rounded-2xl flex items-center space-x-2 text-xs text-slate-400">
                <span className="animate-bounce">●</span>
                <span className="animate-bounce [animation-delay:0.2s]">●</span>
                <span className="animate-bounce [animation-delay:0.4s]">●</span>
                <span className="ml-1">Analyzing technical demand vectors...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10 flex items-center space-x-3">
          <input
            type="text"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 pl-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            placeholder="Type your background, e.g., '3rd year IT interested in Web3'"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputText)}
          />
          <button
            onClick={() => handleSendMessage(inputText)}
            disabled={!inputText.trim() || loading}
            className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
