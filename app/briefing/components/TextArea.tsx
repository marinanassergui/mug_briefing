"use client";

import React, { forwardRef, useEffect, useState } from "react";

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  maxLength?: number;
  subtitle?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, maxLength, subtitle, onChange, value, ...props }, ref) => {
    const [charCount, setCharCount] = useState(0);
    const [inputValue, setInputValue] = useState((value as string) || "");

    useEffect(() => {
      setInputValue((value as string) || "");
      setCharCount(((value as string) || "").length);
    }, [value]);

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      setInputValue(val);
      setCharCount(val.length);
      if (onChange) {
        onChange(e);
      }
    };

    const isOverLimit = maxLength ? charCount > maxLength : false;

    return (
      <div className="w-full flex flex-col mb-4">
        <div className="flex justify-between items-baseline mb-2">
          <label
            htmlFor={props.id || props.name}
            className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black select-none"
          >
            {label} {props.required && <span className="opacity-40">*</span>}
          </label>
          
          {/* Micro Character Counter */}
          {maxLength && (
            <span
              className={`font-syne text-[10px] tracking-widest ${
                isOverLimit ? "font-extrabold underline text-black decoration-2" : "font-normal text-neutral-400"
              }`}
            >
              {charCount}/{maxLength} {isOverLimit && "— EXCEDIDO"}
            </span>
          )}
        </div>

        {subtitle && (
          <span className="font-sans text-xs text-neutral-400 mb-2 leading-relaxed">
            {subtitle}
          </span>
        )}

        <textarea
          ref={ref}
          value={inputValue}
          onChange={handleTextChange}
          className={`w-full font-sans text-base md:text-lg p-3 bg-transparent border ${
            isOverLimit ? "border-2 border-black" : "border-neutral-300"
          } focus:border-black focus:border-2 outline-none transition-all duration-200 resize-none min-h-[120px]`}
          aria-invalid={!!error || isOverLimit}
          aria-describedby={error ? `${props.name}-error` : undefined}
          {...props}
        />

        {error && (
          <span
            id={`${props.name}-error`}
            className="font-syne font-bold text-[11px] uppercase tracking-wider text-black mt-2 block"
            aria-live="polite"
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);

TextArea.displayName = "TextArea";
export default TextArea;
