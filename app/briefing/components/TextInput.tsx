"use client";

import React, { forwardRef, useEffect, useState } from "react";

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  isPhone?: boolean;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, error, isPhone, onChange, value, ...props }, ref) => {
    const [inputValue, setInputValue] = useState((value as string) || "");

    useEffect(() => {
      setInputValue((value as string) || "");
    }, [value]);

    const formatWhatsApp = (val: string): string => {
      const numbers = val.replace(/\D/g, "");
      if (numbers.length === 0) return "";
      if (numbers.length <= 2) return `(${numbers}`;
      if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let rawVal = e.target.value;
      if (isPhone) {
        rawVal = formatWhatsApp(rawVal);
      }
      setInputValue(rawVal);
      if (onChange) {
        // Create a synthetic event or just call onChange with the modified value
        e.target.value = rawVal;
        onChange(e);
      }
    };

    return (
      <div className="w-full flex flex-col mb-4">
        <label
          htmlFor={props.id || props.name}
          className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black mb-2 select-none"
        >
          {label} {props.required && <span className="opacity-40">*</span>}
        </label>
        <input
          ref={ref}
          value={inputValue}
          onChange={handleInputChange}
          className="w-full font-sans text-lg md:text-xl py-3 px-1 bg-transparent border-b border-neutral-300 focus:border-b-2 focus:border-black outline-none transition-all duration-200"
          aria-invalid={!!error}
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

TextInput.displayName = "TextInput";
export default TextInput;
