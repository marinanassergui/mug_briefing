"use client";

import React from "react";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  // If we are on the welcome step (step 0) or final confirmation step, we don't show the progress line/number
  if (currentStep === 0 || currentStep > totalSteps) {
    return null;
  }

  // Calculate percentage (from currentStep / totalSteps)
  const percentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));

  return (
    <div className="fixed top-0 left-0 w-full z-50">
      {/* Micro Progress Line */}
      <div className="w-full h-[2px] bg-neutral-100">
        <div
          className="h-full bg-black origin-left transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${percentage / 100})` }}
        />
      </div>
      
      {/* Micro Step Numbers */}
      <div className="max-w-5xl mx-auto px-6 pt-4 flex justify-end">
        <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 select-none">
          Etapa {currentStep.toString().padStart(2, "0")} / {totalSteps.toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
