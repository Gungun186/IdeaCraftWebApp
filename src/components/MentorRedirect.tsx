import React, { useEffect } from "react";
import { useMentor } from "./MentorContext";

interface MentorRedirectProps {
  onRedirect: () => void;
}

export default function MentorRedirect({ onRedirect }: MentorRedirectProps) {
  const { openMentor } = useMentor();

  useEffect(() => {
    // Open the floating mentor drawer with general context
    openMentor("General Engineering", ["React", "Express", "TypeScript"]);
    // Trigger the callback to return to the student dashboard tab
    onRedirect();
  }, [openMentor, onRedirect]);

  return (
    <div className="flex items-center justify-center h-full min-h-[400px] text-xs text-slate-400">
      <div className="space-y-4 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-500 border-t-transparent mx-auto" />
        <p className="font-medium">Redirecting to Student Dashboard and launching your AI Mentor...</p>
      </div>
    </div>
  );
}
