"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface BriefingDetails {
  id: string;
  briefing_number: string;
  created_at: string;
  status: string;
  
  // Identificação
  client_name: string;
  email: string;
  whatsapp: string;
  preferred_channel: string;
  company_name: string;
  company_url: string;
  
  // Projeto
  lp_type: string;
  project_goal: string;
  target_audience: string;
  differential: string;
  
  // Objetivos
  key_metric: string;
  custom_metric?: string;
  metric_value?: string;
  metric_period?: string;
  no_metric?: boolean;
  current_lp_status: string;
  current_lp_url?: string;
  current_lp_metrics?: string;
  
  // Estética
  references?: string;
  brand_tone: string[];
  things_to_avoid?: string;
  
  // Logística
  platform: string;
  custom_platform?: string;
  timeline: string;
  deadline?: string;
  budget_range: string;
  
  // Encerramento
  additional_info?: string;
  attachments?: string | any[]; // JSON string or Array
}

// Complete mock details with complete briefing payloads
const MOCK_DETAILS: Record<string, BriefingDetails> = {
  "mock-1": {
    id: "mock-1",
    briefing_number: "MUG-BR-4921",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    status: "novo",
    client_name: "Guilherme Santos",
    email: "gui@vortexsaas.co",
    whatsapp: "(11) 98765-4321",
    preferred_channel: "whatsapp",
    company_name: "Vortex SaaS",
    company_url: "vortexsaas.co",
    lp_type: "Captura de leads",
    project_goal: "Queremos capturar 300 trials qualificados de empresas Enterprise por mês.",
    target_audience: "Diretores de TI e CTOs de empresas financeiras que sofrem com infraestrutura lenta e alto custo de manutenção.",
    differential: "Nosso motor de sincronização de banco de dados é 10x mais rápido que o líder de mercado, operando com zero-downtime.",
    key_metric: "Qualidade de leads",
    custom_metric: "",
    metric_value: "300",
    metric_period: "por mês",
    no_metric: false,
    current_lp_status: "Sim, mas a performance é ruim",
    current_lp_url: "vortexsaas.co/legacy-lp",
    current_lp_metrics: "Atualmente convertendo a 0.8% com um CPL médio de R$ 90.",
    references: "https://stripe.com\nhttps://linear.app",
    brand_tone: ["Confiante", "Técnico", "Premium"],
    things_to_avoid: "Evitar termos clichês como 'disruptivo', 'inovador', e cores fluorescentes que não passem seriedade.",
    platform: "Webflow",
    custom_platform: "",
    timeline: "Em até 3 semanas",
    deadline: "2026-06-20",
    budget_range: "R$ 15.000 a R$ 35.000",
    additional_info: "Já temos os mockups figma semi-estruturados para acelerar o processo.",
    attachments: [
      { name: "fluxo_de_onboarding.pdf", size: 450012, url: "#" },
      { name: "logo_branding_vortex.png", size: 102433, url: "#" }
    ],
  },
  "mock-2": {
    id: "mock-2",
    briefing_number: "MUG-BR-8103",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    status: "em_analise",
    client_name: "Mariana Costa",
    email: "mari@estudiocatarina.cc",
    whatsapp: "(48) 98765-1100",
    preferred_channel: "email",
    company_name: "Catarina Cosméticos",
    company_url: "estudiocatarina.cc",
    lp_type: "Vendas diretas",
    project_goal: "Aumentar as vendas diretas do nosso novo kit de óleos essenciais orgânicos.",
    target_audience: "Mulheres entre 25 e 45 anos interessadas em autocuidado, sustentabilidade e aromaterapia premium.",
    differential: "Todos os nossos ingredientes são 100% orgânicos certificados, colhidos localmente no sul do Brasil por cooperativas familiares.",
    key_metric: "Volume de conversões",
    custom_metric: "",
    metric_value: "1000",
    metric_period: "por mês",
    no_metric: false,
    current_lp_status: "Não, é a primeira vez",
    current_lp_url: "",
    current_lp_metrics: "",
    references: "https://aesop.com\nhttps://sallve.com.br",
    brand_tone: ["Acolhedor", "Sóbrio", "Premium"],
    things_to_avoid: "Imagens artificiais de banco de dados, design poluído, e letras miúdas.",
    platform: "Vocês decidem",
    custom_platform: "",
    timeline: "Em até 6 semanas",
    deadline: "",
    budget_range: "R$ 5.000 a R$ 15.000",
    additional_info: "Gostaríamos de foco em fotos autorais dos produtos e micro-animações elegantes.",
    attachments: [],
  }
};

export default function BriefingDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [details, setDetails] = useState<BriefingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("novo");
  const [isUsingMock, setIsUsingMock] = useState(false);

  // 1. Fetch briefing detailed data
  useEffect(() => {
    async function loadDetails() {
      if (!id) return;

      const isSupabaseConfigured =
        process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!isSupabaseConfigured) {
        const mock = MOCK_DETAILS[id as string] || MOCK_DETAILS["mock-1"];
        setDetails(mock);
        setStatus(mock.status);
        setIsUsingMock(true);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("briefings")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;

        if (data) {
          setDetails(data);
          setStatus(data.status);
          setIsUsingMock(false);
        } else {
          // Fallback if record not found in database to let mock display
          const mock = MOCK_DETAILS[id as string] || MOCK_DETAILS["mock-1"];
          setDetails(mock);
          setStatus(mock.status);
          setIsUsingMock(true);
        }
      } catch (e) {
        console.error("Erro ao carregar detalhes do Supabase, recorrendo a mocks.", e);
        const mock = MOCK_DETAILS[id as string] || MOCK_DETAILS["mock-1"];
        setDetails(mock);
        setStatus(mock.status);
        setIsUsingMock(true);
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, [id]);

  // 2. Handle status updates
  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    if (!details) return;

    if (isUsingMock) {
      // Simulate state update locally
      setDetails((prev) => prev ? { ...prev, status: newStatus } : null);
      return;
    }

    try {
      const { error } = await supabase
        .from("briefings")
        .update({ status: newStatus })
        .eq("id", details.id);

      if (error) throw error;
    } catch (e) {
      alert("Ops, não foi possível atualizar o status no Supabase.");
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400">
        Carregando detalhes do briefing...
      </div>
    );
  }

  if (!details) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-syne font-extrabold text-2xl mb-4">Briefing não encontrado.</h1>
        <Link href="/admin" className="underline font-syne font-bold text-xs uppercase tracking-wider text-black">
          Voltar para o painel
        </Link>
      </div>
    );
  }

  // Parse attachments
  let parsedAttachments: any[] = [];
  if (details.attachments) {
    if (typeof details.attachments === "string") {
      try {
        parsedAttachments = JSON.parse(details.attachments);
      } catch (e) {
        parsedAttachments = [];
      }
    } else if (Array.isArray(details.attachments)) {
      parsedAttachments = details.attachments;
    }
  }

  return (
    <div className="min-h-screen flex flex-col p-6 md:p-12 max-w-4xl mx-auto w-full">
      {/* Navigation Top */}
      <nav className="mb-10 flex justify-between items-center">
        <Link
          href="/admin"
          className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-black underline hover:no-underline"
        >
          ← Painel Geral
        </Link>
        <span className="font-syne font-bold text-[10px] uppercase tracking-wide bg-neutral-100 px-2 py-1 select-none text-black">
          {isUsingMock ? "DADOS SIMULADOS" : "DATABASE ATIVO"}
        </span>
      </nav>

      {/* Dossier Header Info */}
      <header className="border border-black p-8 md:p-12 mb-12 flex flex-col md:flex-row justify-between gap-8 items-start">
        <div className="flex-1">
          <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-2 block">
            BRIEFING RECEBIDO EM {new Date(details.created_at).toLocaleDateString("pt-BR")}
          </span>
          <h1 className="font-syne font-extrabold text-3xl md:text-5xl text-black leading-none tracking-tight-titles select-all">
            {details.briefing_number}
          </h1>
          <p className="font-sans text-base text-neutral-500 mt-4 leading-relaxed font-medium select-all">
            {details.client_name} · {details.company_name}
          </p>
        </div>

        {/* Dynamic Status Dropdown */}
        <div className="flex flex-col border border-black p-4 min-w-[200px] w-full md:w-auto">
          <label className="font-syne font-bold text-[9px] uppercase tracking-wide-labels text-neutral-400 mb-2">
            Status do Processo
          </label>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full font-sans text-xs bg-transparent border-none outline-none font-bold uppercase tracking-wider text-black cursor-pointer"
          >
            <option value="novo">Novo</option>
            <option value="em_analise">Em análise</option>
            <option value="proposta_enviada">Proposta enviada</option>
            <option value="fechado">Fechado</option>
            <option value="descartado">Descartado</option>
          </select>
        </div>
      </header>

      {/* Dossier Body */}
      <main className="flex flex-col gap-12 font-sans">
        {/* SECTION 1: Identificação */}
        <section className="border-t border-black pt-8">
          <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 block mb-6">
            01 / IDENTIFICAÇÃO DO LEAD
          </span>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Nome do Cliente
              </span>
              <span className="font-medium text-black text-base select-all">{details.client_name}</span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Melhor Canal de Contato
              </span>
              <span className="font-medium text-black text-base uppercase font-syne text-[11px] tracking-wider border border-neutral-200 px-2 py-0.5">
                {details.preferred_channel === "email" ? "E-mail" : "WhatsApp"}
              </span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                E-mail Profissional
              </span>
              <span className="font-medium text-black text-base select-all">{details.email}</span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                WhatsApp / Celular
              </span>
              <span className="font-medium text-black text-base select-all">{details.whatsapp}</span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Empresa ou Projeto
              </span>
              <span className="font-medium text-black text-base select-all">{details.company_name}</span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Site / Link da Empresa
              </span>
              {details.company_url ? (
                <a
                  href={details.company_url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-black text-base underline hover:no-underline select-all"
                >
                  {details.company_url}
                </a>
              ) : (
                <span className="text-neutral-400 italic">Não informado</span>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: Sobre o projeto */}
        <section className="border-t border-black pt-8">
          <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 block mb-6">
            02 / ESCOPO DO PROJETO
          </span>

          <div className="flex flex-col gap-8 text-sm">
            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Tipo de Landing Page Escolhida
              </span>
              <span className="font-syne font-bold text-base text-black uppercase tracking-wide">
                {details.lp_type}
              </span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Objetivo do projeto em uma frase
              </span>
              <div className="border border-black p-6 font-syne font-bold text-lg md:text-xl text-black leading-relaxed select-all">
                "{details.project_goal}"
              </div>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Público-Alvo / Persona detalhada
              </span>
              <p className="text-black text-base leading-relaxed bg-neutral-50 p-6 border border-neutral-100 select-all">
                {details.target_audience}
              </p>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Por que escolher eles (Diferencial competitivo)
              </span>
              <p className="text-black text-base leading-relaxed bg-neutral-50 p-6 border border-neutral-100 select-all">
                {details.differential}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 3: Objetivos e Métricas */}
        <section className="border-t border-black pt-8">
          <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 block mb-6">
            03 / OBJETIVOS E METRICAS DE CONVERSÃO
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Métrica-chave de sucesso
              </span>
              <span className="font-medium text-black text-base block font-syne font-bold">
                {details.key_metric}
                {details.key_metric === "Outro" && details.custom_metric && (
                  <span className="font-sans font-normal opacity-70 block mt-1">
                    (Especificado: {details.custom_metric})
                  </span>
                )}
              </span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Meta numérica estipulada
              </span>
              <span className="font-medium text-black text-base block select-all">
                {details.no_metric || !details.metric_value ? (
                  <span className="text-neutral-400 italic">Sem meta numérica no momento</span>
                ) : (
                  `${details.metric_value} conversões (${details.metric_period})`
                )}
              </span>
            </div>

            <div className="md:col-span-2 border-t border-neutral-100 pt-6">
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Landing Page rodando hoje
              </span>
              <div className="flex flex-col gap-3">
                <span className="font-medium text-black font-bold font-syne text-xs uppercase">
                  {details.current_lp_status}
                </span>
                {details.current_lp_url && (
                  <div className="mt-2 text-xs">
                    <span className="font-bold text-neutral-400 block mb-1">URL da LP atual:</span>
                    <a
                      href={details.current_lp_url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-black hover:no-underline font-medium select-all"
                    >
                      {details.current_lp_url}
                    </a>
                  </div>
                )}
                {details.current_lp_metrics && (
                  <div className="text-xs">
                    <span className="font-bold text-neutral-400 block mb-1">Métricas informadas:</span>
                    <p className="text-neutral-600 bg-neutral-50 p-4 select-all">{details.current_lp_metrics}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Estética */}
        <section className="border-t border-black pt-8">
          <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 block mb-6">
            04 / ESTÉTICA E TONALIDADE DE MARCA
          </span>

          <div className="flex flex-col gap-8 text-sm">
            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Referências visuais admiradas
              </span>
              {details.references ? (
                <div className="flex flex-col gap-2 bg-neutral-50 p-6 border border-neutral-100">
                  {details.references.split("\n").map((line, idx) => (
                    <a
                      key={idx}
                      href={line.trim()}
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-black hover:no-underline font-medium block text-xs truncate select-all"
                    >
                      {line.trim()}
                    </a>
                  ))}
                </div>
              ) : (
                <span className="text-neutral-400 italic">Nenhuma referência informada</span>
              )}
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Tons da marca desejados (Voz Editorial)
              </span>
              <div className="flex flex-wrap gap-2">
                {details.brand_tone && details.brand_tone.map((tone) => (
                  <span
                    key={tone}
                    className="font-syne font-bold text-[10px] uppercase tracking-wider border border-black px-3 py-1 text-black bg-white"
                  >
                    {tone}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                O que NÃO deve ser feito (Restrições estéticas)
              </span>
              <p className="text-black text-base leading-relaxed bg-neutral-50 p-6 border border-neutral-100 select-all">
                {details.things_to_avoid || <span className="text-neutral-400 italic">Nenhum ponto listado</span>}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 5: Logística */}
        <section className="border-t border-black pt-8">
          <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 block mb-6">
            05 / LOGÍSTICA E INVESTIMENTOS
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Plataforma de Publicação
              </span>
              <span className="font-medium text-black text-base block font-syne font-bold uppercase tracking-wide">
                {details.platform}
                {details.platform === "Stack customizada da empresa" && details.custom_platform && (
                  <span className="font-sans font-normal opacity-70 block mt-1">
                    (Stack: {details.custom_platform})
                  </span>
                )}
              </span>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Cronograma de Prazo Esperado
              </span>
              <span className="font-medium text-black text-base block font-syne font-bold">
                {details.timeline}
                {details.deadline && (
                  <span className="font-sans font-normal opacity-70 block mt-1 text-xs select-all">
                    (Data limite informada: {new Date(details.deadline).toLocaleDateString("pt-BR")})
                  </span>
                )}
              </span>
            </div>

            <div className="md:col-span-2 border-t border-neutral-100 pt-6">
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-1">
                Faixa de Investimento Disponível
              </span>
              <span className="font-syne font-extrabold text-2xl text-black block tracking-tight-titles mt-1 select-all">
                {details.budget_range}
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 6: Encerramento */}
        <section className="border-t border-black pt-8 border-b pb-12 mb-12">
          <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400 block mb-6">
            06 / CONSIDERAÇÕES FINAIS E ANEXOS
          </span>

          <div className="flex flex-col gap-8 text-sm">
            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Informações adicionais do cliente
              </span>
              <p className="text-black text-base leading-relaxed bg-neutral-50 p-6 border border-neutral-100 select-all">
                {details.additional_info || <span className="text-neutral-400 italic">Nenhuma informação adicional</span>}
              </p>
            </div>

            <div>
              <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 block mb-2">
                Arquivos Anexados ({parsedAttachments.length})
              </span>
              {parsedAttachments.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {parsedAttachments.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 border border-neutral-200 font-sans text-xs bg-white"
                    >
                      <span className="font-bold text-black truncate select-all">{file.name}</span>
                      <a
                        href={file.url}
                        download
                        className="font-syne font-bold text-[10px] uppercase tracking-widest text-black hover:underline cursor-pointer border border-black px-3 py-1.5 leading-none"
                      >
                        [Download]
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-neutral-400 italic">Nenhum arquivo anexado</span>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
