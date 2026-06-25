import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  BookOpen,
  Brain,
  Award,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  Play,
  Flame,
  CheckCircle2,
  ChevronRight
} from "lucide-react";

interface WalkthroughProps {
  onClose: () => void;
}

interface TourStep {
  title: string;
  badge: string;
  icon: React.ReactNode;
  description: string;
  features: string[];
  color: string;
  highlightClass?: string;
}

export default function Walkthrough({ onClose }: WalkthroughProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: TourStep[] = [
    {
      title: "Welcome to IdeaCraft Synergy!",
      badge: "PLATFORM ACCELERATOR",
      icon: <Sparkles className="h-10 w-10 text-indigo-500" />,
      description:
        "Welcome to IdeaCraft! We bridge the gap between abstract project ideas and concrete production-ready engineering skills. Let's take a 1-minute visual tour to unlock the main pillars of your student terminal.",
      features: [
        "AI-Generated customized technical curriculums",
        "Personalized project roadmap progress trackers",
        "Real-time Senior Developer AI Mentor support",
        "Community feed to showcase code outputs"
      ],
      color: "from-indigo-500 to-purple-600"
    },
    {
      title: "Your Personalized Student Dashboard",
      badge: "ACADEMIC HUB",
      icon: <Compass className="h-10 w-10 text-emerald-500" />,
      description:
        "This is your central command center. Here you can track your continuous learning streak, view graphical bento analytics charts of your weekly output, and launch active AI-mentored blueprints.",
      features: [
        "Flame streak indicator to keep up daily habits",
        "Enrolled projects syllabus roadmap details",
        "Weekly progress charts and graphical metrics",
        "Active certificates and engineering badges unlocked"
      ],
      color: "from-emerald-500 to-teal-600",
      highlightClass: "#student-dashboard-tab"
    },
    {
      title: "The Syllabus & Blueprint Catalog",
      badge: "DISCOVERY CONSOLE",
      icon: <BookOpen className="h-10 w-10 text-purple-500" />,
      description:
        "Looking for your next technical milestone? The Syllabus Catalog allows you to search dozens of structured, industry-aligned project briefs or request dynamic recommendations tailored to your exact branch and skills.",
      features: [
        "Explore curated tech blueprints (Beginner to Expert)",
        "Review comprehensive, step-by-step multi-day schedules",
        "Enroll in blueprints with a single click",
        "Generate fully bespoke roadmaps matching your interests"
      ],
      color: "from-purple-500 to-indigo-600",
      highlightClass: "#syllabus-catalog-tab"
    },
    {
      title: "AI Director Bot & Floating AI Mentor",
      badge: "INTELLIGENT AGENTS",
      icon: <Brain className="h-10 w-10 text-amber-500" />,
      description:
        "You are never stuck alone. Leverage our dual-agent synergy: the AI Director Bot builds customizable roadmaps, and the floating AI Synergy Mentor provides line-by-line debugging and reviews.",
      features: [
        "Interact with the AI Director to draft tailored topics",
        "Click 'Ask AI Mentor' (bottom-right) on any screen",
        "Get instant formatted code reviews & debugging advice",
        "Access structured Best Practices and conceptual breakdowns"
      ],
      color: "from-amber-500 to-rose-600",
      highlightClass: "#ai-director-bot-tab"
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem("ideacraft_onboarded", "true");
    onClose();
  };

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -15 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col md:flex-row h-auto md:h-[420px]"
      >
        {/* Left column: Visual decoration */}
        <div className={`relative md:w-5/12 bg-gradient-to-br ${step.color} p-8 flex flex-col justify-between text-white overflow-hidden`}>
          {/* Animated decorative shapes */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />

          <div className="relative z-10 space-y-1">
            <span className="text-[10px] font-mono tracking-widest uppercase bg-white/20 text-white/90 px-2.5 py-1 rounded-full font-bold">
              {step.badge}
            </span>
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center py-6">
            <motion.div
              key={currentStep}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="bg-white/10 p-5 rounded-2xl border border-white/20 shadow-inner backdrop-blur-sm"
            >
              {step.icon}
            </motion.div>
          </div>

          <div className="relative z-10 text-center md:text-left space-y-2">
            <span className="text-xs font-mono font-bold text-white/60">
              STAGE {currentStep + 1} OF {steps.length}
            </span>
            <div className="flex justify-center md:justify-start gap-1">
              {steps.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentStep ? "w-6 bg-white" : "w-1.5 bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Explanations & actions */}
        <div className="md:w-7/12 p-8 flex flex-col justify-between space-y-6">
          <div className="flex justify-between items-start">
            <h2 className="text-xl font-black font-display text-slate-900 dark:text-white leading-tight">
              {step.title}
            </h2>
            <button
              onClick={handleComplete}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Skip onboarding"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              {step.description}
            </p>

            <ul className="space-y-2">
              {step.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[11px] text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="font-medium">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-bold text-xs rounded-xl hover:bg-indigo-600 dark:hover:bg-indigo-600 hover:text-white dark:hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-md"
            >
              <span>{currentStep === steps.length - 1 ? "Get Started" : "Continue"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
