"use client";

import React from "react";

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface MultiSelectProps {
  label: string;
  options: Option[];
  value?: string[];
  onChange: (value: string[]) => void;
  error?: string;
  maxSelected?: number;
  columns?: 1 | 2 | 3;
}

export default function MultiSelect({
  label,
  options,
  value = [],
  onChange,
  error,
  maxSelected,
  columns = 3,
}: MultiSelectProps) {
  const handleToggleOption = (optVal: string) => {
    if (value.includes(optVal)) {
      // Remove
      onChange(value.filter((v) => v !== optVal));
    } else {
      // Add if under max limit
      if (!maxSelected || value.length < maxSelected) {
        onChange([...value, optVal]);
      }
    }
  };

  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-2 md:grid-cols-3",
  }[columns];

  return (
    <div className="w-full flex flex-col mb-4">
      <div className="flex justify-between items-baseline mb-4">
        <label className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black select-none">
          {label}
        </label>
        
        {maxSelected && (
          <span className="font-syne text-[10px] tracking-widest text-neutral-400">
            SELECIONE ATÉ {maxSelected} ({value.length}/{maxSelected})
          </span>
        )}
      </div>

      <div className={`grid gap-3 ${gridCols}`}>
        {options.map((option) => {
          const isSelected = value.includes(option.value);
          const isDisabled = !isSelected && maxSelected !== undefined && value.length >= maxSelected;

          return (
            <button
              key={option.value}
              type="button"
              disabled={isDisabled}
              onClick={() => handleToggleOption(option.value)}
              className={`w-full text-left p-4 bg-transparent transition-all duration-200 flex flex-col justify-between select-none ${
                isSelected
                  ? "border-2 border-black text-black"
                  : isDisabled
                  ? "border border-neutral-200 text-neutral-300 cursor-not-allowed"
                  : "border border-black hover:bg-black hover:text-white cursor-pointer"
              }`}
            >
              <div className="flex justify-between items-center w-full">
                <span className="font-syne font-bold text-sm md:text-base">
                  {option.label}
                </span>

                {isSelected && (
                  <span className="font-syne font-extrabold text-sm text-black ml-2 leading-none">
                    ✓
                  </span>
                )}
              </div>
              
              {option.description && (
                <span className="font-sans text-xs mt-1 opacity-70">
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
