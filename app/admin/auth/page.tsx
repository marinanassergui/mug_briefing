"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminAuthPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setErrorMsg("");

    const isSupabaseConfigured =
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!isSupabaseConfigured) {
      setErrorMsg("Supabase não configurado. Use o botão abaixo para simular o acesso.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/admin`,
        },
      });

      if (error) throw error;

      setMessage("Link de acesso enviado! Verifique a sua caixa de entrada.");
    } catch (e: any) {
      setErrorMsg(e.message || "Erro ao solicitar link de acesso.");
    } finally {
      setLoading(false);
    }
  };

  const handleBypass = () => {
    // Directly push to admin for rapid evaluation
    router.push("/admin");
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-6 bg-white text-black">
      <div className="w-full max-w-md border border-black p-8 md:p-12 flex flex-col">
        {/* Eyebrow */}
        <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-4 select-none">
          MUG STUDIO · PAINEL INTERNO
        </span>

        {/* Header */}
        <h1 className="font-syne font-extrabold text-3xl text-black leading-tight tracking-tight-titles mb-6">
          Acesso Restrito.
        </h1>
        
        {/* Helper */}
        <p className="font-sans text-xs text-neutral-500 mb-8 leading-relaxed">
          Insira seu e-mail corporativo para receber um link mágico de acesso de uso único. Sem senhas necessárias.
        </p>

        {/* Login Form */}
        <form onSubmit={handleMagicLinkLogin} className="flex flex-col gap-6">
          <div className="flex flex-col">
            <label
              htmlFor="email"
              className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-black mb-2"
            >
              E-mail corporativo
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ex: contato@mug.studio"
              required
              className="w-full font-sans text-sm py-3 px-1 bg-transparent border-b border-neutral-300 focus:border-black outline-none transition-all duration-200"
            />
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-black text-white font-syne font-bold text-xs uppercase tracking-wide-labels transition-all duration-200 hover:bg-white hover:text-black border border-black cursor-pointer disabled:opacity-40"
          >
            {loading ? "Enviando..." : "Receber Link Mágico"}
          </button>
        </form>

        {/* Feedback Messages */}
        {message && (
          <span className="font-syne font-bold text-[11px] uppercase tracking-wider text-black mt-6 block text-center border border-black p-3">
            {message}
          </span>
        )}

        {errorMsg && (
          <span className="font-syne font-bold text-[11px] uppercase tracking-wider text-black mt-6 block text-center border-2 border-black p-3">
            {errorMsg}
          </span>
        )}

        {/* Bypass / Simulação */}
        <div className="mt-8 border-t border-neutral-200 pt-6 flex flex-col items-center">
          <span className="font-sans text-[10px] text-neutral-400 mb-3 block text-center select-none">
            Desenvolvedor? Teste sem configurar e-mail
          </span>
          <button
            type="button"
            onClick={handleBypass}
            className="w-full py-3 bg-transparent text-black border border-black font-syne font-bold text-[9px] uppercase tracking-wide-labels transition-all duration-200 hover:bg-black hover:text-white cursor-pointer"
          >
            Simular Acesso do Administrador
          </button>
        </div>
      </div>
    </div>
  );
}
