"use client";

import React from "react";

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface SingleSelectProps {
  label: string;
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  error?: string;
  columns?: 1 | 2 | 3;
}

export default function SingleSelect({
  label,
  options,
  value,
  onChange,
  error,
  columns = 1,
}: SingleSelectProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-3",
  }[columns];

  return (
    <div className="w-full flex flex-col mb-4">
      <label className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black mb-4 select-none">
        {label}
      </label>

      <div className={`grid gap-4 ${gridCols}`}>
        {options.map((option) => {
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`w-full text-left p-6 bg-transparent transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "border-2 border-black"
                  : "border border-black hover:bg-black hover:text-white"
              }`}
            >
              <div className="flex justify-between items-start w-full">
                <span
                  className={`font-syne font-bold text-base md:text-lg ${
                    isSelected ? "text-black" : "group-hover:text-white"
                  }`}
                >
                  {option.label}
                </span>
                
                {/* Typographic checkmark in Syne */}
                {isSelected && (
                  <span className="font-syne font-extrabold text-lg text-black ml-2 leading-none">
                    ✓
                  </span>
                )}
              </div>

              {option.description && (
                <span
                  className={`font-sans text-xs md:text-sm mt-2 opacity-70 ${
                    isSelected ? "text-black" : ""
                  }`}
                >
                  {option.description}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <span className="font-syne font-bold text-[11px] uppercase tracking-wider text-black mt-3 block">
          {error}
        </span>
      )}
    </div>
  );
}
