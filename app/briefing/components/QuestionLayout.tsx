"use client";

import React from "react";
import { motion } from "framer-motion";

interface QuestionLayoutProps {
  sectionLabel: string;
  questionText: string;
  subtitle?: string;
  children: React.ReactNode;
  footerActions: React.ReactNode;
}

export default function QuestionLayout({
  sectionLabel,
  questionText,
  subtitle,
  children,
  footerActions,
}: QuestionLayoutProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1.0] }}
      className="w-full max-w-3xl mx-auto px-6 py-12 md:py-24 flex flex-col justify-between min-h-[70vh]"
    >
      <div className="flex-1 flex flex-col justify-center">
        {/* Eyebrow / Section Label */}
        <span className="font-syne font-bold text-[10px] md:text-xs uppercase tracking-wide-labels text-neutral-400 mb-4 block select-none">
          {sectionLabel}
        </span>

        {/* Main Question */}
        <h2 className="font-syne font-extrabold text-3xl md:text-5xl lg:text-6xl text-black leading-tight tracking-tight-titles mb-3">
          {questionText}
        </h2>

        {/* Optional Subtitle */}
        {subtitle && (
          <p className="font-sans text-sm md:text-base text-neutral-500 mb-8 max-w-xl leading-relaxed">
            {subtitle}
          </p>
        )}

        {/* Input Field / Content Slot */}
        <div className="w-full mb-10">{children}</div>
      </div>

      {/* Navigation Footer */}
      <div className="mt-auto pt-6 border-t border-neutral-100 flex items-center justify-between">
        {footerActions}
      </div>
    </motion.div>
  );
}
