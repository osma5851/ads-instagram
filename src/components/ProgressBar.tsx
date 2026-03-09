"use client";

interface ProgressBarProps {
  stage: string;
  percent: number;
  message: string;
}

export default function ProgressBar({ stage, percent, message }: ProgressBarProps) {
  if (stage === "done" || !stage) return null;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-[#3C2415]/70">
        <span>{message}</span>
        <span>{Math.round(percent)}%</span>
      </div>
      <div className="h-3 bg-[#F5EDE3] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#3C2415] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
