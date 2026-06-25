import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, User, BookOpen, Award, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { User as UserType } from "../types";
import { auth } from "../lib/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";

interface AuthProps {
  onAuthSuccess: (token: string, user: UserType) => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState("");

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("1st Year");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        // 1. Authenticate with Express Server Backend first to verify account exists
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("No account available. Please sign up first.");
          }
          throw new Error(data.error || "Authentication synchronization failed.");
        }

        // 2. Also try Firebase Auth Login for real environment tracking
        try {
          await signInWithEmailAndPassword(auth, email, password);
        } catch (fbErr: any) {
          console.warn("Firebase Auth login bypassed or failed, using server session validation:", fbErr.message);
        }

        onAuthSuccess(data.token, data.user);
      } else {
        // 1. Try Real Firebase Auth Signup
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (fbErr: any) {
          console.warn("Firebase Auth signup bypassed or failed, trying server creation:", fbErr.message);
        }

        // 2. Sync with Express Server Backend Session
        const payload = {
          email,
          password,
          fullName,
          college,
          branch,
          year,
          skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
          interests: interests.split(",").map((i) => i.trim()).filter(Boolean),
        };

        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to create your profile on the server.");
        }

        onAuthSuccess(data.token, data.user);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      // 1. Authenticate with real Firebase Google Provider
      const provider = new GoogleAuthProvider();
      const fbResult = await signInWithPopup(auth, provider);
      const fbUser = fbResult.user;

      if (!fbUser.email) {
        throw new Error("Google authentication failed to supply a valid email address.");
      }

      // 2. Synchronize with Backend Express Server
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fbUser.email,
          name: fbUser.displayName || "Google Student",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not register Google profile with the server.");

      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || "Google Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResetSuccess("");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSuccess("A recovery email was dispatched to your email address!");
    } catch (err: any) {
      setError(err.message || "Could not send password reset email.");
    } finally {
      setLoading(false);
    }
  };

  if (isForgot) {
    return (
      <div id="forgot-password-card" className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
        <h2 className="text-2xl font-semibold font-display text-slate-900 dark:text-white mb-2">Reset Password</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Enter your email and we'll send you a real password recovery link.</p>
        
        {error && (
          <div className="p-3 mb-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {resetSuccess && (
          <div className="p-3 mb-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-600 dark:text-emerald-400">
            {resetSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordReset}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  className="pl-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  placeholder="name@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors cursor-pointer"
          >
            {loading ? "Sending..." : "Send Recovery Link"}
          </button>
        </form>
        <button
          onClick={() => { setIsForgot(false); setError(""); setResetSuccess(""); }}
          className="mt-4 text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 block text-center w-full"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl">
      {/* Intro Brand Column */}
      <div className="bg-indigo-600 p-8 md:p-12 text-white flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2 text-indigo-200 mb-8">
            <Sparkles className="h-6 w-6 text-indigo-300" />
            <span className="font-semibold tracking-wider text-xs uppercase">AI Learning Forge</span>
          </div>
          <h1 className="text-4xl font-bold font-display leading-tight mb-4">
            Build Projects That Command Attention.
          </h1>
          <p className="text-indigo-100 text-sm leading-relaxed max-w-sm">
            Discover customized syllabus guidelines, interactive AI mentorship, complete showcase readme generations, and publish intellectual properties securely.
          </p>
        </div>

        <div className="space-y-4 mt-8">
          <div className="flex items-center space-x-3 text-indigo-100 text-sm">
            <ShieldCheck className="h-5 w-5 text-indigo-300 flex-shrink-0" />
            <span>Structured roadmap days & verification quizzes</span>
          </div>
          <div className="flex items-center space-x-3 text-indigo-100 text-sm">
            <Award className="h-5 w-5 text-indigo-300 flex-shrink-0" />
            <span>Verifiable career credentials & LinkedIn points</span>
          </div>
        </div>

        <p className="text-xs text-indigo-300 mt-12">
          © 2026 IdeaCraft. All standards protected.
        </p>
      </div>

      {/* Auth Input Fields Column */}
      <div className="p-8 md:p-12 flex flex-col justify-center">
        <div className="mb-6">
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
            {isLogin ? "Welcome Back" : "Form your Profile"}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {isLogin ? "Log in to check your streaks and current builds." : "Kickstart your technical roadmap within minutes."}
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    className="pl-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Gungun Patel"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">College</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    placeholder="State Engineering"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Branch</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Computer Science"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Year of Study</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Skills (comma separated)</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    placeholder="React, CSS, JS"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Interests (comma separated)</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    placeholder="AI, Web, Blockchain"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                className="pl-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                placeholder="gungunwork25@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">Password</label>
              {isLogin && (
                <button type="button" onClick={() => setIsForgot(true)} className="text-xs text-indigo-500 hover:underline">
                  Forgot?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                className="pl-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors flex items-center justify-center space-x-2 cursor-pointer"
          >
            {loading ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            ) : (
              <>
                <span>{isLogin ? "Sign In" : "Register"}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100 dark:border-slate-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white dark:bg-slate-900 px-3 text-slate-400">Or continue with</span>
          </div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          type="button"
          className="w-full py-2 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950 font-medium text-sm transition-colors flex items-center justify-center space-x-2 cursor-pointer"
        >
          <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Google Student Account</span>
        </button>

        <p className="mt-6 text-center text-xs text-slate-400">
          {isLogin ? "Need a personalized syllabus?" : "Already configured a timeline?"}{" "}
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-500 font-medium hover:underline"
          >
            {isLogin ? "Register now" : "Sign In instead"}
          </button>
        </p>
      </div>
    </div>
  );
}
