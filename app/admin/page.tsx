"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface BriefingItem {
  id: string;
  briefing_number: string;
  created_at: string;
  status: string;
  client_name: string;
  email: string;
  company_name: string;
  lp_type: string;
  budget_range: string;
}

// Highly realistic mock data for zero-config startup
const MOCK_BRIEFINGS: BriefingItem[] = [
  {
    id: "mock-1",
    briefing_number: "MUG-BR-4921",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2h ago
    status: "novo",
    client_name: "Guilherme Santos",
    email: "gui@vortexsaas.co",
    company_name: "Vortex SaaS",
    lp_type: "Captura de leads",
    budget_range: "R$ 15.000 a R$ 35.000",
  },
  {
    id: "mock-2",
    briefing_number: "MUG-BR-8103",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    status: "em_analise",
    client_name: "Mariana Costa",
    email: "mari@estudiocatarina.cc",
    company_name: "Catarina Cosméticos",
    lp_type: "Vendas diretas",
    budget_range: "R$ 5.000 a R$ 15.000",
  },
  {
    id: "mock-3",
    briefing_number: "MUG-BR-2039",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
    status: "proposta_enviada",
    client_name: "Roberto Mendes",
    email: "mendes@capitalflow.io",
    company_name: "Capital Flow Inc",
    lp_type: "Lançamento de produto",
    budget_range: "Acima de R$ 35.000",
  },
  {
    id: "mock-4",
    briefing_number: "MUG-BR-1182",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), // 7 days ago
    status: "fechado",
    client_name: "Julia Ferraz",
    email: "j.ferraz@nexus.com.br",
    company_name: "Nexus Educação",
    lp_type: "Institucional/Sobre",
    budget_range: "Até R$ 5.000",
  },
  {
    id: "mock-5",
    briefing_number: "MUG-BR-7590",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(), // 10 days ago
    status: "descartado",
    client_name: "Arthur Nogueira",
    email: "arthur@jogofacil.app",
    company_name: "Jogo Fácil Bet",
    lp_type: "Outro",
    budget_range: "R$ 15.000 a R$ 35.000",
  },
];

export default function AdminDashboard() {
  const [briefings, setBriefings] = useState<BriefingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [budgetFilter, setBudgetFilter] = useState("todos");
  const [isUsingMock, setIsUsingMock] = useState(false);

  // 1. Fetch data from Supabase, fallback to Mock Data if unconfigured
  useEffect(() => {
    async function loadBriefings() {
      const isSupabaseConfigured =
        process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!isSupabaseConfigured) {
        setBriefings(MOCK_BRIEFINGS);
        setIsUsingMock(true);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("briefings")
          .select("id, briefing_number, created_at, status, client_name, email, company_name, lp_type, budget_range")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          setBriefings(data);
          setIsUsingMock(false);
        } else {
          // If Supabase is connected but empty, initialize it with mocks for premium visual assessment
          setBriefings(MOCK_BRIEFINGS);
          setIsUsingMock(true);
        }
      } catch (e) {
        console.error("Erro ao carregar dados do Supabase, utilizando mocks.", e);
        setBriefings(MOCK_BRIEFINGS);
        setIsUsingMock(true);
      } finally {
        setLoading(false);
      }
    }

    loadBriefings();
  }, []);

  // 2. Client-side filtering & searching
  const filteredBriefings = briefings.filter((item) => {
    const matchesSearch =
      item.client_name.toLowerCase().includes(search.toLowerCase()) ||
      item.company_name.toLowerCase().includes(search.toLowerCase()) ||
      item.briefing_number.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "todos" || item.status === statusFilter;
    const matchesBudget = budgetFilter === "todos" || item.budget_range === budgetFilter;

    return matchesSearch && matchesStatus && matchesBudget;
  });

  // 3. Export tools
  const exportToCSV = () => {
    const headers = "Número,Data,Cliente,E-mail,Empresa,Tipo LP,Orçamento,Status\n";
    const rows = filteredBriefings
      .map(
        (b) =>
          `"${b.briefing_number}","${new Date(b.created_at).toLocaleDateString()}","${b.client_name}","${b.email}","${b.company_name}","${b.lp_type}","${b.budget_range}","${b.status}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `briefings_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    const blob = new Blob([JSON.stringify(filteredBriefings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `briefings_export_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "novo": return "Novo";
      case "em_analise": return "Em análise";
      case "proposta_enviada": return "Proposta enviada";
      case "fechado": return "Fechado";
      case "descartado": return "Descartado";
      default: return status;
    }
  };

  const getStatusStyle = (status: string) => {
    // Standardizing B&W styling (no colored badges!)
    switch (status) {
      case "novo":
        return "border border-black font-extrabold px-2 py-0.5";
      case "em_analise":
        return "underline decoration-2 font-bold px-1";
      case "proposta_enviada":
        return "font-semibold opacity-70";
      case "fechado":
        return "bg-black text-white px-2 py-0.5";
      case "descartado":
        return "line-through opacity-40";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-6 md:p-12 max-w-7xl mx-auto w-full">
      {/* Header section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-black pb-8 mb-10 gap-6">
        <div>
          <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-2 block">
            MUG STUDIO · PAINEL INTERNO
          </span>
          <h1 className="font-syne font-extrabold text-3xl md:text-5xl text-black leading-none tracking-tight-titles">
            Briefings Recebidos.
          </h1>
          {isUsingMock && (
            <span className="font-syne font-bold text-[9px] tracking-wide bg-neutral-100 text-black px-2 py-1 mt-2 inline-block">
              MODO DE SIMULAÇÃO (ZERO CONFIG)
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex gap-4">
          <button
            onClick={exportToCSV}
            className="px-4 py-3 bg-transparent text-black border border-black font-syne font-bold text-[10px] uppercase tracking-wider hover:bg-black hover:text-white transition-all cursor-pointer"
          >
            Exportar CSV
          </button>
          <button
            onClick={exportToJSON}
            className="px-4 py-3 bg-transparent text-black border border-black font-syne font-bold text-[10px] uppercase tracking-wider hover:bg-black hover:text-white transition-all cursor-pointer"
          >
            Exportar JSON
          </button>
        </div>
      </header>

      {/* Filters section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Search */}
        <div className="flex flex-col">
          <label className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-2">
            Pesquisar por texto
          </label>
          <input
            type="text"
            placeholder="Cliente, empresa, código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full font-sans text-sm py-3 px-1 bg-transparent border-b border-neutral-300 focus:border-black outline-none transition-all duration-200"
          />
        </div>

        {/* Status Filter */}
        <div className="flex flex-col">
          <label className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-2">
            Filtrar por Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full font-sans text-sm py-3 px-1 bg-transparent border-b border-neutral-300 focus:border-black outline-none transition-all duration-200"
          >
            <option value="todos">Todos os status</option>
            <option value="novo">Novo</option>
            <option value="em_analise">Em análise</option>
            <option value="proposta_enviada">Proposta enviada</option>
            <option value="fechado">Fechado</option>
            <option value="descartado">Descartado</option>
          </select>
        </div>

        {/* Budget Filter */}
        <div className="flex flex-col">
          <label className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-2">
            Filtrar por Orçamento
          </label>
          <select
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            className="w-full font-sans text-sm py-3 px-1 bg-transparent border-b border-neutral-300 focus:border-black outline-none transition-all duration-200"
          >
            <option value="todos">Todas as faixas</option>
            <option value="Até R$ 5.000">Até R$ 5.000</option>
            <option value="R$ 5.000 a R$ 15.000">R$ 5.000 a R$ 15.000</option>
            <option value="R$ 15.000 a R$ 35.000">R$ 15.000 a R$ 35.000</option>
            <option value="Acima de R$ 35.000">Acima de R$ 35.000</option>
            <option value="Ainda não sei">Ainda não sei</option>
          </select>
        </div>
      </section>

      {/* Grid List editorial table */}
      <section className="flex-1 overflow-x-auto">
        {loading ? (
          <div className="py-24 text-center font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400">
            Carregando briefings...
          </div>
        ) : filteredBriefings.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-neutral-300 font-syne font-bold text-xs uppercase tracking-wide-labels text-neutral-400">
            Nenhum briefing encontrado com os filtros atuais.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-neutral-200 font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400">
                <th className="pb-4 font-bold">Código</th>
                <th className="pb-4 font-bold">Data</th>
                <th className="pb-4 font-bold">Cliente</th>
                <th className="pb-4 font-bold">Empresa</th>
                <th className="pb-4 font-bold">Tipo de LP</th>
                <th className="pb-4 font-bold">Orçamento</th>
                <th className="pb-4 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-sans text-xs">
              {filteredBriefings.map((b) => (
                <tr key={b.id} className="group hover:bg-neutral-50 cursor-pointer">
                  <td className="py-5 font-syne font-bold text-sm">
                    <Link href={`/admin/${b.id}`} className="block select-all">
                      {b.briefing_number}
                    </Link>
                  </td>
                  <td className="py-5 text-neutral-500">
                    <Link href={`/admin/${b.id}`} className="block">
                      {new Date(b.created_at).toLocaleDateString("pt-BR")}
                    </Link>
                  </td>
                  <td className="py-5 font-medium text-black">
                    <Link href={`/admin/${b.id}`} className="block">
                      {b.client_name}
                    </Link>
                  </td>
                  <td className="py-5 text-neutral-500">
                    <Link href={`/admin/${b.id}`} className="block select-all">
                      {b.company_name}
                    </Link>
                  </td>
                  <td className="py-5 text-neutral-500">
                    <Link href={`/admin/${b.id}`} className="block">
                      {b.lp_type}
                    </Link>
                  </td>
                  <td className="py-5 font-medium text-black">
                    <Link href={`/admin/${b.id}`} className="block">
                      {b.budget_range}
                    </Link>
                  </td>
                  <td className="py-5 text-right font-syne text-[10px] uppercase tracking-wide-labels">
                    <Link href={`/admin/${b.id}`} className="inline-block">
                      <span className={getStatusStyle(b.status)}>
                        {getStatusLabel(b.status)}
                      </span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
