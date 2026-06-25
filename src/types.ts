export interface User {
  id: string;
  fullName: string;
  email: string;
  college: string;
  branch: string;
  year: string;
  skills: string[];
  interests: string[];
  streak: number;
  progressPercent: number;
  completedProjectIds: string[];
  enrolledProjectIds: string[];
  badges: Badge[];
  certificates: Certificate[];
  avatarUrl?: string;
  weeklyHours?: number[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface Certificate {
  id: string;
  projectId: string;
  projectName: string;
  issuedAt: string;
  credentialId: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string; // e.g. "4 Weeks"
  resumeRating: number; // 1-10 scale
  industryRelevance: "High" | "Medium" | "Low";
  techStack: string[];
  overview: string;
  prerequisites: string[];
  datasets?: string[];
  videos?: string[];
}

export interface RoadmapDay {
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

export interface ResourceItem {
  id: string;
  title: string;
  type: "documentation" | "article" | "video" | "cheatsheet" | "repo" | "practice" | "document" | "cheat_sheet" | "repository" | "practice_question";
  technology: string;
  url: string;
  description: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}

export interface MentorMessage {
  id: string;
  sender: "user" | "mentor";
  text: string;
  timestamp: string;
}

export interface CommunityProject {
  id: string;
  userId: string;
  creatorName: string;
  projectName: string;
  description: string;
  githubUrl: string;
  demoUrl?: string;
  techStack: string[];
  likes: string[]; // List of user IDs who liked
  bookmarks: string[]; // List of user IDs who bookmarked
  ratings: { userId: string; score: number }[]; // Ratings list
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface CareerDocs {
  readme: string;
  resumeBullets: string[];
  linkedinDescription: string;
  pptOutline: string;
  documentation: string;
  interviewQuestions: string[];
}

export interface PatentDocs {
  researchGuide: string;
  patentGuide: string;
  publicationChecklist: string[];
  innovationTips: string[];
  ipAwareness: string;
  commercializationSuggestions: string;
}
