"use client";

import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { AnimatePresence } from "framer-motion";

// Custom UI Components
import ProgressBar from "./components/ProgressBar";
import QuestionLayout from "./components/QuestionLayout";
import TextInput from "./components/TextInput";
import TextArea from "./components/TextArea";
import SingleSelect from "./components/SingleSelect";
import MultiSelect from "./components/MultiSelect";
import FileUpload from "./components/FileUpload";
import NavButtons from "./components/NavButtons";
import ConfirmationScreen from "./components/ConfirmationScreen";

// Validation & Schemas
import { stepSchemas, BriefingFormValues } from "@/lib/schemas";

const TOTAL_STEPS = 17; // Steps 1 to 17 are the conversational steps (Step 0 is welcome)

const DEFAULT_FORM_VALUES: BriefingFormValues = {
  client_name: "",
  email: "",
  whatsapp: "",
  preferred_channel: "email",
  company_name: "",
  company_url: "",
  lp_type: "",
  project_goal: "",
  target_audience: "",
  differential: "",
  key_metric: "",
  custom_metric: "",
  metric_value: "",
  metric_period: "por mês",
  no_metric: false,
  current_lp_status: "",
  current_lp_url: "",
  current_lp_metrics: "",
  references: "",
  brand_tone: [],
  things_to_avoid: "",
  platform: "",
  custom_platform: "",
  timeline: "",
  deadline: "",
  budget_range: "",
  additional_info: "",
  attachments: [],
};

export default function BriefingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [hasDraft, setHasDraft] = useState(false);
  const [draftStep, setDraftStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedBriefingNumber, setSubmittedBriefingNumber] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors, isValid },
  } = useForm<BriefingFormValues>({
    defaultValues: DEFAULT_FORM_VALUES,
    mode: "all",
  });

  const formValues = watch();

  // 1. Check for drafts on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem("mug_briefing_draft");
    if (savedDraft) {
      try {
        const { values, step, timestamp } = JSON.parse(savedDraft);
        const ageInDays = (Date.now() - timestamp) / (1000 * 60 * 60 * 24);
        
        // Show restore dialog only if draft is newer than 30 days
        if (ageInDays < 30) {
          setHasDraft(true);
          setDraftStep(step);
          // Pre-populate form with saved values
          reset(values);
        }
      } catch (e) {
        console.error("Erro ao ler draft do localStorage:", e);
      }
    }
  }, [reset]);

  // 2. Auto-save form values & current step on state change
  useEffect(() => {
    if (currentStep > 0 && !isSubmitted) {
      const draftPayload = {
        values: formValues,
        step: currentStep,
        timestamp: Date.now(),
      };
      localStorage.setItem("mug_briefing_draft", JSON.stringify(draftPayload));
    }
  }, [formValues, currentStep, isSubmitted]);

  // 3. Global Keyboard Navigation (Enter/Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is inside a confirmation screen or submittting, do nothing
      if (isSubmitted || isSubmitting) return;

      const target = e.target as HTMLElement;

      // Escape to go back (only if we are beyond step 0)
      if (e.key === "Escape" && currentStep > 0) {
        e.preventDefault();
        handleBack();
      }

      // Enter to advance (only if target is not textarea and step is valid)
      if (e.key === "Enter" && target.tagName !== "TEXTAREA") {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentStep, formValues, isSubmitting, isSubmitted]);

  // Step schema key mapper
  const getStepSchemaKey = (step: number) => {
    switch (step) {
      case 1: return "clientName";
      case 2: return "clientContact";
      case 3: return "clientCompany";
      case 4: return "lpType";
      case 5: return "projectGoal";
      case 6: return "targetAudience";
      case 7: return "differential";
      case 8: return "keyMetric";
      case 9: return "metricGoal";
      case 10: return "currentLp";
      case 11: return "visualReferences";
      case 12: return "brandTone";
      case 13: return "thingsToAvoid";
      case 14: return "platform";
      case 15: return "timeline";
      case 16: return "budgetRange";
      case 17: return "closing";
      default: return null;
    }
  };

  // Step field list mapper (for trigger validation)
  const getStepFields = (step: number): (keyof BriefingFormValues)[] => {
    switch (step) {
      case 1: return ["client_name"];
      case 2: return ["email", "whatsapp", "preferred_channel"];
      case 3: return ["company_name", "company_url"];
      case 4: return ["lp_type"];
      case 5: return ["project_goal"];
      case 6: return ["target_audience"];
      case 7: return ["differential"];
      case 8: return ["key_metric", "custom_metric"];
      case 9: return ["no_metric", "metric_value", "metric_period"];
      case 10: return ["current_lp_status", "current_lp_url", "current_lp_metrics"];
      case 11: return ["references"];
      case 12: return ["brand_tone"];
      case 13: return ["things_to_avoid"];
      case 14: return ["platform", "custom_platform"];
      case 15: return ["timeline", "deadline"];
      case 16: return ["budget_range"];
      case 17: return ["additional_info", "attachments"];
      default: return [];
    }
  };

  const handleNext = async () => {
    if (currentStep === 0) {
      setCurrentStep(1);
      return;
    }

    const fields = getStepFields(currentStep);
    const isStepValid = await trigger(fields);

    if (isStepValid) {
      if (currentStep === TOTAL_STEPS) {
        // Last step -> submit the form
        await onSubmitForm();
      } else {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const startFromZero = () => {
    localStorage.removeItem("mug_briefing_draft");
    reset(DEFAULT_FORM_VALUES);
    setHasDraft(false);
    setCurrentStep(0);
  };

  const restoreDraft = () => {
    setCurrentStep(draftStep);
    setHasDraft(false);
  };

  const onSubmitForm = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/submit-briefing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formValues),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erro ao enviar o briefing.");
      }

      const result = await response.json();
      
      // Clear draft on successful submit
      localStorage.removeItem("mug_briefing_draft");
      
      setSubmittedBriefingNumber(result.briefing_number);
      setSubmittedEmail(formValues.email);
      setIsSubmitted(true);
    } catch (e: any) {
      alert(`Ops, ocorreu um erro ao enviar: ${e.message}. Por favor, tente novamente.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // If already submitted, display gorgeous confirmation page
  if (isSubmitted) {
    return (
      <ConfirmationScreen
        briefingNumber={submittedBriefingNumber}
        email={submittedEmail}
      />
    );
  }

  // If there's an active draft, display the clean Mug-styled restore splash screen
  if (hasDraft) {
    return (
      <div className="w-full max-w-xl mx-auto px-6 py-24 md:py-48 flex flex-col justify-center min-h-[80vh]">
        <span className="font-syne font-bold text-[10px] uppercase tracking-wide-labels text-neutral-400 mb-6">
          MUG STUDIO — RASCUNHO SALVO
        </span>
        <h1 className="font-syne font-extrabold text-3xl md:text-5xl text-black leading-tight tracking-tight-titles mb-6">
          Você já começou um briefing.
        </h1>
        <p className="font-sans text-sm md:text-base text-neutral-500 mb-10 leading-relaxed">
          Identificamos que você iniciou o preenchimento de um briefing nos últimos 30 dias. Gostaria de continuar de onde parou ou prefere começar um novo do zero?
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={restoreDraft}
            className="px-6 py-4 bg-black text-white border border-black font-syne font-bold text-xs uppercase tracking-wide-labels hover:bg-white hover:text-black transition-all duration-200 cursor-pointer"
          >
            Continuar de onde parei →
          </button>
          <button
            type="button"
            onClick={startFromZero}
            className="px-6 py-4 bg-transparent text-black border border-black font-syne font-bold text-xs uppercase tracking-wide-labels hover:bg-black hover:text-white transition-all duration-200 cursor-pointer"
          >
            Começar do zero
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Micropogress Bar */}
      <ProgressBar currentStep={currentStep} totalSteps={TOTAL_STEPS} />

      <main className="flex-1 flex flex-col items-center justify-center py-10">
        <AnimatePresence mode="wait">
          {/* STEP 0: Welcome Screen */}
          {currentStep === 0 && (
            <QuestionLayout
              key="step-0"
              sectionLabel="BRIEFING — MUG STUDIO"
              questionText="Vamos entender seu projeto."
              subtitle="Esse briefing leva uns 10 minutos. Quanto mais específica você for, mais rápida e precisa fica nossa proposta. Sem campos obrigatórios desnecessários — só o que importa."
              footerActions={
                <div className="w-full flex justify-between items-center flex-wrap gap-4 mt-6">
                  {/* Meta Infos */}
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-syne font-bold tracking-wide-labels text-neutral-400 uppercase">
                    <span>TEMPO: ~10 MIN</span>
                    <span>ETAPAS: 17</span>
                    <span>PRIVACIDADE GARANTIDA</span>
                  </div>
                  
                  {/* Button */}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-8 py-4 bg-black text-white border border-black font-syne font-bold text-xs uppercase tracking-wide-labels hover:bg-white hover:text-black transition-all duration-200 cursor-pointer"
                  >
                    COMEÇAR →
                  </button>
                </div>
              }
            >
              {/* Empty placeholder space for alignment */}
              <div className="h-4" />
            </QuestionLayout>
          )}

          {/* STEP 1: Identification (About you) */}
          {currentStep === 1 && (
            <QuestionLayout
              key="step-1"
              sectionLabel="01 / IDENTIFICAÇÃO"
              questionText="Como você se chama?"
              subtitle="Pra gente saber com quem está falando."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.client_name && !errors.client_name}
                />
              }
            >
              <TextInput
                label="Seu nome completo"
                placeholder="Ex: Marina Nasser"
                required
                error={errors.client_name?.message}
                {...register("client_name")}
              />
            </QuestionLayout>
          )}

          {/* STEP 2: Identification (Contact channels) */}
          {currentStep === 2 && (
            <QuestionLayout
              key="step-2"
              sectionLabel="01 / IDENTIFICAÇÃO"
              questionText="Qual o melhor canal pra conversa?"
              subtitle="Vamos usar o que você marcar como preferência principal."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={
                    !!formValues.email &&
                    !!formValues.whatsapp &&
                    !errors.email &&
                    !errors.whatsapp
                  }
                />
              }
            >
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput
                    label="E-mail profissional"
                    placeholder="marina@empresa.com"
                    type="email"
                    required
                    error={errors.email?.message}
                    {...register("email")}
                  />
                  <TextInput
                    label="WhatsApp"
                    placeholder="(11) 99999-9999"
                    type="tel"
                    isPhone={true}
                    required
                    error={errors.whatsapp?.message}
                    {...register("whatsapp")}
                  />
                </div>

                <Controller
                  name="preferred_channel"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-col">
                      <span className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black mb-3">
                        Prefere que a gente chame por:
                      </span>
                      <div className="flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer font-sans text-sm select-none">
                          <input
                            type="radio"
                            name="preferred_channel"
                            value="email"
                            checked={field.value === "email"}
                            onChange={() => field.onChange("email")}
                            className="w-4 h-4 border border-black checked:bg-black focus:outline-none appearance-none checked:border-4"
                          />
                          E-mail
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-sans text-sm select-none">
                          <input
                            type="radio"
                            name="preferred_channel"
                            value="whatsapp"
                            checked={field.value === "whatsapp"}
                            onChange={() => field.onChange("whatsapp")}
                            className="w-4 h-4 border border-black checked:bg-black focus:outline-none appearance-none checked:border-4"
                          />
                          WhatsApp
                        </label>
                      </div>
                    </div>
                  )}
                />
              </div>
            </QuestionLayout>
          )}

          {/* STEP 3: Identification (Company info) */}
          {currentStep === 3 && (
            <QuestionLayout
              key="step-3"
              sectionLabel="01 / IDENTIFICAÇÃO"
              questionText="Qual o nome do projeto ou empresa?"
              subtitle="Se tiver um site ou perfil de rede social ativo, ajuda a dar contexto."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.company_name && !errors.company_name && !errors.company_url}
                />
              }
            >
              <div className="flex flex-col gap-6">
                <TextInput
                  label="Nome da empresa/projeto"
                  placeholder="Ex: Mug Studio"
                  required
                  error={errors.company_name?.message}
                  {...register("company_name")}
                />
                <TextInput
                  label="Site atual ou perfil social (opcional)"
                  placeholder="Ex: www.mug.studio"
                  type="text"
                  error={errors.company_url?.message}
                  {...register("company_url")}
                />
              </div>
            </QuestionLayout>
          )}

          {/* STEP 4: About the project (LP type select) */}
          {currentStep === 4 && (
            <QuestionLayout
              key="step-4"
              sectionLabel="02 / SOBRE O PROJETO"
              questionText="Que tipo de landing page você precisa?"
              subtitle="Selecione o modelo que melhor descreve seu objetivo atual."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.lp_type}
                />
              }
            >
              <Controller
                name="lp_type"
                control={control}
                render={({ field }) => (
                  <SingleSelect
                    label="Escolha uma opção"
                    options={[
                      {
                        value: "Lançamento de produto",
                        label: "Lançamento de produto",
                        description: "Pra apresentar algo novo ao mercado",
                      },
                      {
                        value: "Captura de leads",
                        label: "Captura de leads",
                        description: "Pra alimentar funil comercial",
                      },
                      {
                        value: "Vendas diretas",
                        label: "Vendas diretas",
                        description: "Pra conversão imediata de compra",
                      },
                      {
                        value: "Institucional/Sobre",
                        label: "Institucional/Sobre",
                        description: "Pra apresentar o negócio",
                      },
                      {
                        value: "Outro",
                        label: "Outro",
                        description: "Conta pra gente nos detalhes",
                      },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.lp_type?.message}
                  />
                )}
              />
            </QuestionLayout>
          )}

          {/* STEP 5: About the project (In a sentence) */}
          {currentStep === 5 && (
            <QuestionLayout
              key="step-5"
              sectionLabel="02 / SOBRE O PROJETO"
              questionText="Em uma frase, o que essa LP precisa fazer?"
              subtitle="Limite de 280 caracteres. Seja específico para forçar o foco."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.project_goal && !errors.project_goal}
                />
              }
            >
              <TextArea
                label="O objetivo principal da página"
                placeholder="Pode ser 'vender o curso X em 30 dias', 'capturar 200 leads qualificados por mês', ou qualquer coisa específica."
                maxLength={280}
                required
                error={errors.project_goal?.message}
                {...register("project_goal")}
              />
            </QuestionLayout>
          )}

          {/* STEP 6: About the project (Target audience) */}
          {currentStep === 6 && (
            <QuestionLayout
              key="step-6"
              sectionLabel="02 / SOBRE O PROJETO"
              questionText="Quem precisa ler essa LP e tomar ação?"
              subtitle="Descreva sua persona principal: idade, cargo, dor, momento. Quanto mais específica, melhor."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.target_audience && !errors.target_audience}
                />
              }
            >
              <TextArea
                label="Público-alvo / Persona"
                placeholder="Ex: Gestores de marketing em SaaS de tecnologia, com faturamento acima de R$ 100k/mês, frustrados com o CPL alto e querendo escala comercial."
                required
                error={errors.target_audience?.message}
                {...register("target_audience")}
              />
            </QuestionLayout>
          )}

          {/* STEP 7: About the project (Differential value) */}
          {currentStep === 7 && (
            <QuestionLayout
              key="step-7"
              sectionLabel="02 / SOBRE O PROJETO"
              questionText="Por que essa pessoa deveria escolher vocês e não um concorrente?"
              subtitle="Sem modéstia. O que vocês fazem melhor, mais barato, mais rápido, diferente?"
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.differential && !errors.differential}
                />
              }
            >
              <TextArea
                label="Seu diferencial competitivo"
                placeholder="Ex: Nosso método de onboarding entrega a integração em 24h, enquanto a média de mercado é de 7 dias, eliminando a ansiedade pós-venda."
                required
                error={errors.differential?.message}
                {...register("differential")}
              />
            </QuestionLayout>
          )}

          {/* STEP 8: Objectives & metrics (Key metric select) */}
          {currentStep === 8 && (
            <QuestionLayout
              key="step-8"
              sectionLabel="03 / OBJETIVOS E MÉTRICAS"
              questionText="Como vocês vão saber que essa LP funcionou?"
              subtitle="Escolha a métrica central de sucesso. Caso selecione Outro, favor detalhar."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={
                    !!formValues.key_metric &&
                    (formValues.key_metric !== "Outro" || (!!formValues.custom_metric && !errors.custom_metric))
                  }
                />
              }
            >
              <div className="flex flex-col gap-6">
                <Controller
                  name="key_metric"
                  control={control}
                  render={({ field }) => (
                    <SingleSelect
                      label="Métrica-chave de sucesso"
                      options={[
                        { value: "Volume de conversões", label: "Volume de conversões (vendas, inscrições, cadastros)" },
                        { value: "Qualidade de leads", label: "Qualidade de leads (leads qualificados pelo time)" },
                        { value: "Taxa de conversão", label: "Taxa de conversão (% de visitantes que agem)" },
                        { value: "Engajamento", label: "Engajamento (tempo na página, scroll, interações)" },
                        { value: "Outro", label: "Outro" },
                      ]}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        if (val !== "Outro") setValue("custom_metric", "");
                      }}
                      error={errors.key_metric?.message}
                    />
                  )}
                />

                {formValues.key_metric === "Outro" && (
                  <TextInput
                    label="Especifique a outra métrica"
                    placeholder="Digite a métrica-chave customizada"
                    required
                    error={errors.custom_metric?.message}
                    {...register("custom_metric")}
                  />
                )}
              </div>
            </QuestionLayout>
          )}

          {/* STEP 9: Objectives & metrics (Numerical goals) */}
          {currentStep === 9 && (
            <QuestionLayout
              key="step-9"
              sectionLabel="03 / OBJETIVOS E MÉTRICAS"
              questionText="Você tem uma meta específica em mente?"
              subtitle="Uma meta de quantidade de ações desejadas."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={
                    formValues.no_metric ||
                    (!!formValues.metric_value && !errors.metric_value)
                  }
                />
              }
            >
              <div className="flex flex-col gap-6">
                <Controller
                  name="no_metric"
                  control={control}
                  render={({ field }) => (
                    <label className="flex items-center gap-2 cursor-pointer font-sans text-sm select-none border border-black p-4 hover:bg-neutral-50">
                      <input
                        type="checkbox"
                        checked={!!field.value}
                        onChange={(e) => {
                          field.onChange(e.target.checked);
                          if (e.target.checked) {
                            setValue("metric_value", "");
                          }
                        }}
                        className="w-4 h-4 border border-black checked:bg-black focus:outline-none appearance-none checked:border-4"
                      />
                      Ainda não tenho meta específica
                    </label>
                  )}
                />

                {!formValues.no_metric && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextInput
                      label="Meta numérica (ex: 200, 50)"
                      placeholder="Ex: 250"
                      type="number"
                      required
                      error={errors.metric_value?.message}
                      {...register("metric_value")}
                    />

                    <Controller
                      name="metric_period"
                      control={control}
                      render={({ field }) => (
                        <div className="flex flex-col">
                          <label className="font-syne font-bold text-xs uppercase tracking-wide-labels text-black mb-2 select-none">
                            Período
                          </label>
                          <select
                            value={field.value}
                            onChange={field.onChange}
                            className="w-full font-sans text-lg py-3 px-2 bg-transparent border-b border-neutral-300 focus:border-b-2 focus:border-black outline-none transition-all duration-200"
                          >
                            <option value="por semana">por semana</option>
                            <option value="por mês">por mês</option>
                            <option value="por trimestre">por trimestre</option>
                            <option value="outro">outro</option>
                          </select>
                        </div>
                      )}
                    />
                  </div>
                )}
              </div>
            </QuestionLayout>
          )}

          {/* STEP 10: Objectives & metrics (Current LP status) */}
          {currentStep === 10 && (
            <QuestionLayout
              key="step-10"
              sectionLabel="03 / OBJETIVOS E MÉTRICAS"
              questionText="Você já tem alguma LP rodando hoje?"
              subtitle="Caso possua, a URL nos ajudará a analisar o que pode ser melhorado."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={
                    !!formValues.current_lp_status &&
                    (!formValues.current_lp_status.startsWith("Sim") ||
                      (!!formValues.current_lp_url && !errors.current_lp_url))
                  }
                />
              }
            >
              <div className="flex flex-col gap-6">
                <Controller
                  name="current_lp_status"
                  control={control}
                  render={({ field }) => (
                    <SingleSelect
                      label="Status da landing page atual"
                      options={[
                        { value: "Sim, e a performance é boa", label: "Sim, e a performance é boa — queremos melhorar ainda mais" },
                        { value: "Sim, mas a performance é ruim", label: "Sim, mas a performance é ruim — precisamos repensar" },
                        { value: "Sim, mas é genérica/template", label: "Sim, mas é genérica/template — queremos algo profissional" },
                        { value: "Não, é a primeira vez", label: "Não, é a primeira vez" },
                      ]}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        if (!val.startsWith("Sim")) {
                          setValue("current_lp_url", "");
                          setValue("current_lp_metrics", "");
                        }
                      }}
                      error={errors.current_lp_status?.message}
                    />
                  )}
                />

                {formValues.current_lp_status && formValues.current_lp_status.startsWith("Sim") && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextInput
                      label="URL da LP atual"
                      placeholder="seu-site.com.br/lp"
                      required
                      error={errors.current_lp_url?.message}
                      {...register("current_lp_url")}
                    />
                    <TextInput
                      label="Métricas atuais (opcional)"
                      placeholder="Ex: 2% conv., 500 visitas/mês"
                      error={errors.current_lp_metrics?.message}
                      {...register("current_lp_metrics")}
                    />
                  </div>
                )}
              </div>
            </QuestionLayout>
          )}

          {/* STEP 11: Aesthetics & references (Visual references) */}
          {currentStep === 11 && (
            <QuestionLayout
              key="step-11"
              sectionLabel="04 / ESTÉTICA E REFERÊNCIA"
              questionText="Tem alguma LP ou site que você admira?"
              subtitle="Pode ser um concorrente direto ou inspiração de outro mercado."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!errors.references}
                />
              }
            >
              <TextArea
                label="URLs de referência (até 5, uma por linha)"
                placeholder="https://site-referencia.com&#10;https://outro-site.com/design"
                error={errors.references?.message}
                {...register("references")}
              />
            </QuestionLayout>
          )}

          {/* STEP 12: Aesthetics & references (Brand tone select) */}
          {currentStep === 12 && (
            <QuestionLayout
              key="step-12"
              sectionLabel="04 / ESTÉTICA E REFERÊNCIA"
              questionText="Como vocês querem soar nessa LP?"
              subtitle="Escolha até 3 tons que definem a voz editorial da marca."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={
                    !!formValues.brand_tone &&
                    formValues.brand_tone.length >= 1 &&
                    formValues.brand_tone.length <= 3
                  }
                />
              }
            >
              <Controller
                name="brand_tone"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    label="Tons da marca (máximo de 3)"
                    maxSelected={3}
                    options={[
                      { value: "Confiante", label: "Confiante" },
                      { value: "Acolhedor", label: "Acolhedor" },
                      { value: "Provocador", label: "Provocador" },
                      { value: "Técnico", label: "Técnico" },
                      { value: "Divertido", label: "Divertido" },
                      { value: "Sóbrio", label: "Sóbrio" },
                      { value: "Direto", label: "Direto" },
                      { value: "Detalhista", label: "Detalhista" },
                      { value: "Premium", label: "Premium" },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.brand_tone?.message}
                  />
                )}
              />
            </QuestionLayout>
          )}

          {/* STEP 13: Aesthetics & references (What to avoid) */}
          {currentStep === 13 && (
            <QuestionLayout
              key="step-13"
              sectionLabel="04 / ESTÉTICA E REFERÊNCIA"
              questionText="Tem algo que a gente definitivamente NÃO deve fazer?"
              subtitle="Estilos, termos ou cores indesejadas. O negativo é tão importante quanto o positivo."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!errors.things_to_avoid}
                />
              }
            >
              <TextArea
                label="O que evitar"
                placeholder="Ex: Cores infantis, termos extremamente formais, ou animações exageradas."
                error={errors.things_to_avoid?.message}
                {...register("things_to_avoid")}
              />
            </QuestionLayout>
          )}

          {/* STEP 14: Logistics & operation (Platform target) */}
          {currentStep === 14 && (
            <QuestionLayout
              key="step-14"
              sectionLabel="05 / LOGÍSTICA E OPERAÇÃO"
              questionText="Onde você quer publicar essa LP?"
              subtitle="Podemos publicar em seu construtor de preferência ou entregar codificado."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={
                    !!formValues.platform &&
                    (formValues.platform !== "Stack customizada da empresa" ||
                      (!!formValues.custom_platform && !errors.custom_platform))
                  }
                />
              }
            >
              <div className="flex flex-col gap-6">
                <Controller
                  name="platform"
                  control={control}
                  render={({ field }) => (
                    <SingleSelect
                      label="Plataforma de publicação"
                      columns={2}
                      options={[
                        { value: "Webflow", label: "Webflow" },
                        { value: "Framer", label: "Framer" },
                        { value: "Lovable / Bolt / v0", label: "Lovable / Bolt / v0" },
                        { value: "WordPress / Elementor", label: "WordPress / Elementor" },
                        { value: "Stack customizada da empresa", label: "Stack customizada da empresa" },
                        { value: "Vocês decidem", label: "Vocês decidem (Recomendação Mug)" },
                      ]}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        if (val !== "Stack customizada da empresa") setValue("custom_platform", "");
                      }}
                      error={errors.platform?.message}
                    />
                  )}
                />

                {formValues.platform === "Stack customizada da empresa" && (
                  <TextInput
                    label="Especifique a stack customizada"
                    placeholder="Ex: Next.js + Tailwind + Vercel"
                    required
                    error={errors.custom_platform?.message}
                    {...register("custom_platform")}
                  />
                )}
              </div>
            </QuestionLayout>
          )}

          {/* STEP 15: Logistics & operation (Timeline / Deadlines) */}
          {currentStep === 15 && (
            <QuestionLayout
              key="step-15"
              sectionLabel="05 / LOGÍSTICA E OPERAÇÃO"
              questionText="Quando você precisa dessa LP no ar?"
              subtitle="O prazo ajuda a alinhar nosso cronograma e modelos comerciais."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.timeline && !errors.timeline && !errors.deadline}
                />
              }
            >
              <div className="flex flex-col gap-6">
                <Controller
                  name="timeline"
                  control={control}
                  render={({ field }) => (
                    <SingleSelect
                      label="Cronograma estimado"
                      options={[
                        { value: "Em até 7 dias úteis", label: "Em até 7 dias úteis (Modelo Express)" },
                        { value: "Em até 3 semanas", label: "Em até 3 semanas (Modelo Padrão)" },
                        { value: "Em até 6 semanas", label: "Em até 6 semanas (Modelo Completo)" },
                        { value: "Sem urgência específica", label: "Sem urgência específica — quero o melhor resultado" },
                      ]}
                      value={field.value}
                      onChange={field.onChange}
                      error={errors.timeline?.message}
                    />
                  )}
                />

                <TextInput
                  label="Tem alguma data limite específica? (opcional)"
                  type="date"
                  error={errors.deadline?.message}
                  {...register("deadline")}
                />
              </div>
            </QuestionLayout>
          )}

          {/* STEP 16: Logistics & operation (Budget range) */}
          {currentStep === 16 && (
            <QuestionLayout
              key="step-16"
              sectionLabel="05 / LOGÍSTICA E OPERAÇÃO"
              questionText="Qual a faixa de investimento que você tem em mente?"
              subtitle="Pergunta direta porque economiza tempo dos dois lados. Sem julgamento — só pra alinhar expectativa."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  isValid={!!formValues.budget_range}
                />
              }
            >
              <Controller
                name="budget_range"
                control={control}
                render={({ field }) => (
                  <SingleSelect
                    label="Faixa de investimento"
                    options={[
                      { value: "Até R$ 5.000", label: "Até R$ 5.000" },
                      { value: "R$ 5.000 a R$ 15.000", label: "R$ 5.000 a R$ 15.000" },
                      { value: "R$ 15.000 a R$ 35.000", label: "R$ 15.000 a R$ 35.000" },
                      { value: "Acima de R$ 35.000", label: "Acima de R$ 35.000" },
                      { value: "Ainda não sei", label: "Ainda não sei — gostaria de receber proposta com referência" },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.budget_range?.message}
                  />
                )}
              />
            </QuestionLayout>
          )}

          {/* STEP 17: Closing & attachments (Something more) */}
          {currentStep === 17 && (
            <QuestionLayout
              key="step-17"
              sectionLabel="06 / ENCERRAMENTO"
              questionText="Tem mais alguma coisa importante?"
              subtitle="Espaço aberto. Conta o que ficou de fora, anexa documentos, manda referência extra. O que ajudar."
              footerActions={
                <NavButtons
                  onBack={handleBack}
                  onNext={handleNext}
                  showBack={true}
                  nextText="Finalizar e Enviar →"
                  isSubmitting={isSubmitting}
                  isValid={!errors.additional_info}
                />
              }
            >
              <div className="flex flex-col gap-6">
                <TextArea
                  label="Informações adicionais (opcional)"
                  placeholder="Se houver outros detalhes que não cobrimos no fluxo, sinta-se à vontade para escrever aqui."
                  error={errors.additional_info?.message}
                  {...register("additional_info")}
                />

                <Controller
                  name="attachments"
                  control={control}
                  render={({ field }) => (
                    <FileUpload
                      label="Anexo opcional (PDF, JPG, PNG)"
                      subtitle="Arraste arquivos aqui ou clique para selecionar (máximo 5 arquivos, até 10MB cada)."
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </QuestionLayout>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
