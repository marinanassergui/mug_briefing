"use client";

import React from "react";

interface NavButtonsProps {
  onBack?: () => void;
  onNext?: () => void;
  showBack: boolean;
  nextText?: string;
  isSubmitting?: boolean;
  isValid?: boolean;
}

export default function NavButtons({
  onBack,
  onNext,
  showBack,
  nextText = "Continuar →",
  isSubmitting = false,
  isValid = true,
}: NavButtonsProps) {
  return (
    <div className="w-full flex items-center justify-between mt-4">
      {/* Back Button */}
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black underline hover:no-underline disabled:opacity-40 transition-all duration-200 cursor-pointer bg-transparent py-2 border-none"
        >
          ← Voltar
        </button>
      ) : (
        <div aria-hidden="true" />
      )}

      {/* Next / Submit Button */}
      <button
        type="button"
        onClick={onNext}
        disabled={isSubmitting || !isValid}
        className={`px-8 py-4 font-syne font-bold text-xs uppercase tracking-wide-labels transition-all duration-200 border border-black cursor-pointer ${
          isSubmitting || !isValid
            ? "bg-neutral-100 text-neutral-300 border-neutral-100 cursor-not-allowed"
            : "bg-black text-white hover:bg-white hover:text-black hover:border-black"
        }`}
      >
        {isSubmitting ? "Enviando..." : nextText}
      </button>
    </div>
  );
}
