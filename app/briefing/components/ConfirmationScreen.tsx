"use client";

import React from "react";
import { motion } from "framer-motion";

interface ConfirmationScreenProps {
  briefingNumber: string;
  email: string;
}

export default function ConfirmationScreen({
  briefingNumber,
  email,
}: ConfirmationScreenProps) {
  const currentDate = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1.0] }}
      className="w-full max-w-2xl mx-auto px-6 py-16 md:py-32 flex flex-col justify-center min-h-[80vh]"
    >
      {/* Section Eyebrow */}
      <span className="font-syne font-bold text-[10px] md:text-xs uppercase tracking-wide-labels text-neutral-400 mb-6 block select-none">
        MUG STUDIO — CONFIRMAÇÃO
      </span>

      {/* Massive Header */}
      <h1 className="font-syne font-extrabold text-4xl md:text-6xl text-black leading-tight tracking-tight-titles mb-6">
        Briefing recebido.
      </h1>

      {/* Subheading */}
      <p className="font-sans text-base md:text-lg text-neutral-500 mb-10 max-w-xl leading-relaxed">
        A gente vai ler com calma e responder em até 24 horas com uma proposta ou perguntas adicionais. Até lá.
      </p>

      {/* Meta-info Card */}
      <div className="border border-black p-8 mb-12 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:justify-between border-b border-neutral-100 pb-3 gap-2">
          <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400">
            NÚMERO DO BRIEFING
          </span>
          <span className="font-syne font-extrabold text-sm text-black select-all">
            {briefingNumber}
          </span>
        </div>
        
        <div className="flex flex-col md:flex-row md:justify-between border-b border-neutral-100 pb-3 gap-2">
          <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400">
            DATA DE ENVIO
          </span>
          <span className="font-sans text-xs font-medium text-black">
            {currentDate}
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:justify-between gap-2">
          <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400">
            E-MAIL DE CONFIRMAÇÃO
          </span>
          <span className="font-sans text-xs font-medium text-black select-all">
            Enviado para {email}
          </span>
        </div>
      </div>

      {/* Back button */}
      <div>
        <a
          href="https://mug.studio"
          className="inline-block px-8 py-4 bg-black text-white border border-black font-syne font-bold text-xs uppercase tracking-wide-labels transition-all duration-200 hover:bg-white hover:text-black"
        >
          VOLTAR PARA MUG.STUDIO →
        </a>
      </div>
    </motion.div>
  );
}
