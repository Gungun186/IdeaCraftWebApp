import React, { useState, useEffect } from "react";
import { Award, Flame, Star, Trophy, Search } from "lucide-react";

interface LeaderboardUser {
  name: string;
  college: string;
  score: number;
  streak: number;
  rank: number;
}

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"global" | "local">("global");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch("/api/leaderboard");
        const data = await response.json();
        setLeaderboard(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 h-44 w-44 rounded-full bg-yellow-500/10 blur-xl -mr-10 -mt-10" />
        <div className="space-y-2 relative z-10">
          <div className="flex items-center space-x-2 text-yellow-400">
            <Trophy className="h-5 w-5" />
            <span className="font-semibold text-xs tracking-wider uppercase font-mono">Arena Leaderboard</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold font-display">Student Innovation Standings</h1>
          <p className="text-slate-400 text-xs md:text-sm max-w-xl leading-relaxed">
            Streaks, milestones, completed project certifications, and reviews logged to the showcase contribute to your overall innovation XP.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leaderboard Scoreboard Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/50 pb-4">
            <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Active Standing Scoreboard</h3>
            
            <div className="flex space-x-1 p-0.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-850 text-xs">
              <button
                onClick={() => setActiveTab("global")}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${activeTab === "global" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400 font-semibold" : "text-slate-500"}`}
              >
                Global
              </button>
              <button
                onClick={() => setActiveTab("local")}
                className={`px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${activeTab === "local" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400 font-semibold" : "text-slate-500"}`}
              >
                Peer Colleges
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs animate-pulse">Computing standings...</div>
          ) : (
            <div className="space-y-3">
              {leaderboard.map((student, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all ${idx === 0 ? "bg-yellow-50/25 dark:bg-yellow-950/5 border-yellow-100 dark:border-yellow-950/20" : idx === 1 ? "bg-slate-50/45 dark:bg-slate-950/10 border-slate-100 dark:border-slate-800/50" : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800"}`}
                >
                  <div className="flex items-center space-x-4">
                    {/* Rank Indicator */}
                    <div className={`h-8 w-8 rounded-lg font-bold font-mono text-xs flex items-center justify-center ${idx === 0 ? "bg-yellow-100 text-yellow-700" : idx === 1 ? "bg-slate-200 text-slate-700" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>
                      {idx + 1}
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                        <span>{student.name}</span>
                        {idx === 0 && <span className="text-xs">👑</span>}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{student.college}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 text-xs">
                    {/* Streak */}
                    <div className="flex items-center space-x-1 text-orange-500">
                      <Flame className="h-4 w-4 fill-orange-500/10" />
                      <span className="font-bold font-mono">{student.streak}d</span>
                    </div>

                    {/* XP Score */}
                    <div className="flex items-center space-x-1 text-slate-700 dark:text-slate-300">
                      <Star className="h-4 w-4 text-indigo-500" />
                      <span className="font-bold font-mono">{student.score} XP</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scoring metrics details side card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm h-fit space-y-4 text-xs">
          <h3 className="text-sm font-semibold font-display text-slate-900 dark:text-white">Standings Rubric</h3>
          <p className="text-slate-400 leading-relaxed">
            IdeaCraft awards XP dynamically based on verifiable classroom achievements:
          </p>
          
          <div className="space-y-3.5 border-t border-slate-50 dark:border-slate-800/50 pt-4">
            <div className="flex items-start space-x-2.5">
              <span className="p-1 rounded bg-orange-50 dark:bg-orange-950/20 text-orange-500">🔥</span>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block">Daily Milestone logs</span>
                <span className="text-[11px] text-slate-400">Awarded +15 XP for every sequential day verified on our roadmaps.</span>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <span className="p-1 rounded bg-green-50 dark:bg-green-950/20 text-green-500">🏆</span>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block">Roadmap completions</span>
                <span className="text-[11px] text-slate-400">Awarded +400 XP upon issuing of a verified credential on your profile.</span>
              </div>
            </div>

            <div className="flex items-start space-x-2.5">
              <span className="p-1 rounded bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500">✨</span>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300 block">Peer feedback & rates</span>
                <span className="text-[11px] text-slate-400">Publishing repos to the public showcase awards +50 XP per star/review from peers.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
