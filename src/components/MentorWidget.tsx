import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useMentor } from "./MentorContext";
import {
  X,
  Send,
  Sparkles,
  Terminal,
  CheckCircle,
  AlertCircle,
  Trash2,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Brain,
  Minimize2
} from "lucide-react";

export default function MentorWidget() {
  const {
    isOpen,
    messages,
    activeProjectName,
    activeTechStack,
    isLoading,
    openMentor,
    closeMentor,
    sendMessage,
    clearChat
  } = useMentor();

  const [input, setInput] = useState("");
  const [activeTabs, setActiveTabs] = useState<Record<string, "explanation" | "code" | "bestPractices" | "debuggingTips">>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chats
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  // Handle send message
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput("");
    await sendMessage(text);
  };

  const handleCopyCode = (code: string, msgId: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const selectMessageTab = (msgId: string, tab: "explanation" | "code" | "bestPractices" | "debuggingTips") => {
    setActiveTabs((prev) => ({ ...prev, [msgId]: tab }));
  };

  return (
    <div id="ai-mentor-system" className="fixed bottom-6 right-6 z-50 font-sans">
      {/* 1. Floating Action Button (FAB) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            id="mentor-fab"
            onClick={() => openMentor()}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer relative group border border-indigo-500/20"
          >
            {/* Glowing ring */}
            <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 opacity-30 blur-sm group-hover:opacity-60 transition duration-300 animate-pulse" />
            
            <div className="relative flex items-center space-x-2">
              <Brain className="h-5 w-5 animate-bounce-slow" />
              <span className="text-xs font-bold font-display tracking-tight pr-1">Ask AI Mentor</span>
            </div>
            
            {activeProjectName && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* 2. Compact Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mentor-drawer"
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-96 h-[540px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
          >
            {/* Header Section */}
            <header className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <Sparkles className="h-4.5 w-4.5 text-indigo-100" />
                </div>
                <div>
                  <h3 className="text-xs font-bold font-display tracking-tight block">AI Synergy Mentor</h3>
                  <p className="text-[10px] text-slate-400 leading-none">Senior Developer Buddy</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                  title="Clear Conversation"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={closeMentor}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Minimize"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Project Context Badge (Dynamic indicator) */}
            <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-1.5 truncate">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-slate-400">Context:</span>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 truncate max-w-[180px]">
                  {activeProjectName || "General Engineering"}
                </span>
              </div>
              {activeTechStack && activeTechStack.length > 0 && (
                <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono truncate max-w-[100px]">
                  {activeTechStack[0]}
                </span>
              )}
            </div>

            {/* Chat Messages Panel */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
              {/* Confirm Clear Overlay */}
              <AnimatePresence>
                {showConfirmClear && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-950/80 z-20 flex items-center justify-center p-6 text-center"
                  >
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xl border border-slate-200 dark:border-slate-800 space-y-3 max-w-xs">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Clear entire chat history?</p>
                      <p className="text-[10px] text-slate-400">This will erase all saved mentor dialogue logs permanently.</p>
                      <div className="flex space-x-2 pt-1">
                        <button
                          onClick={() => {
                            clearChat();
                            setShowConfirmClear(false);
                          }}
                          className="flex-1 py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                        >
                          Clear
                        </button>
                        <button
                          onClick={() => setShowConfirmClear(false)}
                          className="flex-1 py-1.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const isStructured = !isUser && (msg.explanation || msg.code || msg.bestPractices || msg.debuggingTips);
                const activeTab = activeTabs[msg.id] || "explanation";

                return (
                  <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[90%] rounded-2xl p-3 shadow-sm ${
                      isUser
                        ? "bg-indigo-600 text-white rounded-tr-none"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none"
                    }`}>
                      {/* User Simple Message */}
                      {isUser && <p className="text-xs font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                      {/* General Assistant text (e.g. welcome message) */}
                      {!isUser && msg.text && (
                        <p className="text-xs font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      )}

                      {/* Structured Assistant Code Review / Mentorship content */}
                      {!isUser && isStructured && (
                        <div className="space-y-3">
                          {/* Inner Tabs Navigation */}
                          <div className="flex border-b border-slate-100 dark:border-slate-800 pb-1.5 overflow-x-auto gap-1 scrollbar-none">
                            {msg.explanation && (
                              <button
                                onClick={() => selectMessageTab(msg.id, "explanation")}
                                className={`text-[9px] font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                                  activeTab === "explanation"
                                    ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                                    : "text-slate-400 hover:text-slate-600"
                                }`}
                              >
                                Concept
                              </button>
                            )}
                            {msg.code && (
                              <button
                                onClick={() => selectMessageTab(msg.id, "code")}
                                className={`text-[9px] font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                                  activeTab === "code"
                                    ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                                    : "text-slate-400 hover:text-slate-600"
                                }`}
                              >
                                Blueprint Code
                              </button>
                            )}
                            {msg.bestPractices && (
                              <button
                                onClick={() => selectMessageTab(msg.id, "bestPractices")}
                                className={`text-[9px] font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                                  activeTab === "bestPractices"
                                    ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                                    : "text-slate-400 hover:text-slate-600"
                                }`}
                              >
                                Best Practice
                              </button>
                            )}
                            {msg.debuggingTips && (
                              <button
                                onClick={() => selectMessageTab(msg.id, "debuggingTips")}
                                className={`text-[9px] font-semibold px-2 py-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                                  activeTab === "debuggingTips"
                                    ? "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                                    : "text-slate-400 hover:text-slate-600"
                                }`}
                              >
                                Debugging
                              </button>
                            )}
                          </div>

                          {/* Tab Content Display */}
                          <div className="text-[11px] leading-relaxed">
                            {activeTab === "explanation" && msg.explanation && (
                              <div className="space-y-1">
                                <span className="text-[9px] font-mono font-bold text-indigo-500 block">EXPLANATION</span>
                                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{msg.explanation}</p>
                              </div>
                            )}

                            {activeTab === "code" && msg.code && (
                              <div className="space-y-1.5">
                                <div className="flex justify-between items-center bg-slate-950 text-slate-400 px-2.5 py-1 rounded-t-lg">
                                  <span className="text-[8px] font-mono flex items-center gap-1">
                                    <Terminal className="h-3 w-3 text-indigo-400" />
                                    <span>syntax snippet</span>
                                  </span>
                                  <button
                                    onClick={() => handleCopyCode(msg.code || "", msg.id)}
                                    className="p-1 hover:text-white transition-colors cursor-pointer"
                                    title="Copy Code"
                                  >
                                    {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                                  </button>
                                </div>
                                <pre className="bg-slate-950 text-slate-100 p-3 rounded-b-lg overflow-x-auto text-[10px] font-mono leading-relaxed max-h-[180px]">
                                  <code>{msg.code}</code>
                                </pre>
                              </div>
                            )}

                            {activeTab === "bestPractices" && msg.bestPractices && (
                              <div className="space-y-1 bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-100/50 dark:border-emerald-900/10">
                                <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                                  <span>BEST PRACTICES & STANDARDS</span>
                                </span>
                                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{msg.bestPractices}</p>
                              </div>
                            )}

                            {activeTab === "debuggingTips" && msg.debuggingTips && (
                              <div className="space-y-1 bg-amber-50/50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100/50 dark:border-amber-900/10">
                                <span className="text-[9px] font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                  <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                                  <span>AI DEBUGGING TIPS</span>
                                </span>
                                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{msg.debuggingTips}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-1 text-[8px] text-slate-400 dark:text-slate-500 font-mono text-right leading-none">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Loader indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 rounded-2xl rounded-tl-none p-3 shadow-sm flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-[10px] font-mono">Mentor thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Form Input Section */}
            <form onSubmit={handleSend} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Ask about components, routes, bugs..."
                className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
