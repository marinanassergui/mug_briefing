import Link from "next/link";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 md:py-24 text-center bg-white text-black min-h-[90vh]">
      <div className="w-full max-w-3xl flex flex-col items-center">
        {/* Eyebrow */}
        <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 mb-6 select-none">
          MUG STUDIO — BRIEFING
        </span>

        {/* Massive Typographic Header */}
        <h1 className="font-syne font-extrabold text-4xl md:text-7xl lg:text-8xl text-black leading-none tracking-tight-titles mb-8 select-none">
          Menos Discovery.<br />
          Mais Aresta.
        </h1>

        {/* Context description */}
        <p className="font-sans text-sm md:text-lg text-neutral-500 max-w-xl mb-12 leading-relaxed">
          Nossa primeira conversa de verdade começa aqui. Responda nosso briefing estruturado para eliminar 70% do tempo de discovery e nos dar os dados necessários para uma proposta precisa em 24h.
        </p>

        {/* Buttons and actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16">
          <Link
            href="/briefing"
            className="px-10 py-5 bg-black text-white border border-black font-syne font-bold text-xs uppercase tracking-wide-labels hover:bg-white hover:text-black transition-all duration-200"
          >
            Começar Briefing →
          </Link>
          <Link
            href="/admin/auth"
            className="px-10 py-5 bg-transparent text-black border border-black font-syne font-bold text-xs uppercase tracking-wide-labels hover:bg-black hover:text-white transition-all duration-200"
          >
            Acesso Restrito
          </Link>
        </div>

        {/* Small metadata details */}
        <div className="flex gap-x-8 gap-y-2 flex-wrap justify-center border-t border-neutral-100 pt-8 w-full font-syne font-bold text-[10px] tracking-wide-labels text-neutral-400 uppercase select-none">
          <span>COLETA GUIADA</span>
          <span>ESTADO PERSISTIDO NATIVO</span>
          <span>DISPATCH DE EMAILS TRANSACIONAIS</span>
          <span>DADOS 100% SEGUROS</span>
        </div>
      </div>
    </div>
  );
}
