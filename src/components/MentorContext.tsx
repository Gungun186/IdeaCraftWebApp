import React, { createContext, useContext, useState, useEffect } from "react";

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  timestamp: string;
  explanation?: string;
  code?: string;
  bestPractices?: string;
  debuggingTips?: string;
  text?: string; // Fallback or general text
}

interface MentorContextType {
  isOpen: boolean;
  messages: MentorMessage[];
  activeProjectName: string | null;
  activeTechStack: string[] | null;
  isLoading: boolean;
  openMentor: (projectName?: string, techStack?: string[]) => void;
  closeMentor: () => void;
  sendMessage: (query: string) => Promise<void>;
  clearChat: () => void;
}

const MentorContext = createContext<MentorContextType | undefined>(undefined);

export function MentorProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [activeProjectName, setActiveProjectName] = useState<string | null>(null);
  const [activeTechStack, setActiveTechStack] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem("ideacraft_mentor_messages");
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages));
      } catch (err) {
        console.error("Failed to parse saved mentor messages", err);
      }
    }

    const savedProjectName = localStorage.getItem("ideacraft_mentor_project_name");
    const savedTechStack = localStorage.getItem("ideacraft_mentor_tech_stack");
    if (savedProjectName) setActiveProjectName(savedProjectName);
    if (savedTechStack) {
      try {
        setActiveTechStack(JSON.parse(savedTechStack));
      } catch (err) {
        console.error("Failed to parse saved mentor tech stack", err);
      }
    }

    // Check if open_mentor_on_load is set (e.g. from /mentor redirect)
    if (localStorage.getItem("open_mentor_on_load") === "true") {
      setIsOpen(true);
      localStorage.removeItem("open_mentor_on_load");
    }
  }, []);

  // Save messages to localStorage on change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("ideacraft_mentor_messages", JSON.stringify(messages));
    } else {
      localStorage.removeItem("ideacraft_mentor_messages");
    }
  }, [messages]);

  // Save active project info to localStorage
  useEffect(() => {
    if (activeProjectName) {
      localStorage.setItem("ideacraft_mentor_project_name", activeProjectName);
    } else {
      localStorage.removeItem("ideacraft_mentor_project_name");
    }

    if (activeTechStack) {
      localStorage.setItem("ideacraft_mentor_tech_stack", JSON.stringify(activeTechStack));
    } else {
      localStorage.removeItem("ideacraft_mentor_tech_stack");
    }
  }, [activeProjectName, activeTechStack]);

  const openMentor = (projectName?: string, techStack?: string[]) => {
    setIsOpen(true);
    if (projectName) {
      setActiveProjectName(projectName);
    }
    if (techStack) {
      setActiveTechStack(techStack);
    }

    // Add a welcome message if the chat is empty
    if (messages.length === 0) {
      const pName = projectName || activeProjectName || "General Engineering";
      const stackStr = techStack ? techStack.join(", ") : activeTechStack ? activeTechStack.join(", ") : "Modern stack";
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          timestamp: new Date().toISOString(),
          text: `Hi there! I am your dedicated Senior AI Developer Mentor. I am here to help you design, build, and debug your project **"${pName}"** (Stack: **${stackStr}**).\n\nAsk me any engineering question, request a code review, or let me know what bug you are trying to solve!`,
        },
      ]);
    }
  };

  const closeMentor = () => {
    setIsOpen(false);
  };

  const sendMessage = async (query: string) => {
    if (!query.trim()) return;

    const userMsg: MentorMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      timestamp: new Date().toISOString(),
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("ideacraft_token") || ""}`,
        },
        body: JSON.stringify({
          query,
          projectName: activeProjectName,
          techStack: activeTechStack,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get response from AI mentor server");
      }

      const data = await res.json();
      const assistantMsg: MentorMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        timestamp: new Date().toISOString(),
        explanation: data.explanation,
        code: data.code,
        bestPractices: data.bestPractices,
        debuggingTips: data.debuggingTips,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Mentor sendMessage error", error);
      const errorMsg: MentorMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        timestamp: new Date().toISOString(),
        text: "I apologize, but I encountered an error connecting to my mentorship server. Please verify your connection and try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setActiveProjectName(null);
    setActiveTechStack(null);
    localStorage.removeItem("ideacraft_mentor_messages");
    localStorage.removeItem("ideacraft_mentor_project_name");
    localStorage.removeItem("ideacraft_mentor_tech_stack");
  };

  return (
    <MentorContext.Provider
      value={{
        isOpen,
        messages,
        activeProjectName,
        activeTechStack,
        isLoading,
        openMentor,
        closeMentor,
        sendMessage,
        clearChat,
      }}
    >
      {children}
    </MentorContext.Provider>
  );
}

export function useMentor() {
  const context = useContext(MentorContext);
  if (!context) {
    throw new Error("useMentor must be used within a MentorProvider");
  }
  return context;
}
