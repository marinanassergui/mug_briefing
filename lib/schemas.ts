import { z } from "zod";
import disposableDomains from "disposable-email-domains";

// Helper to check if domain is disposable
const isDisposableEmail = (email: string): boolean => {
  const parts = email.split("@");
  if (parts.length < 2) return false;
  const domain = parts[1].toLowerCase().trim();
  // Check exact domain or subdomain matches
  return disposableDomains.includes(domain);
};

// URL protocol injection helper
const sanitizeUrl = (url: string | undefined): string => {
  if (!url) return "";
  let cleaned = url.trim();
  if (cleaned && !/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  return cleaned;
};

// Custom URL schema with auto https injection
export const urlSchema = z
  .string()
  .trim()
  .transform((val) => sanitizeUrl(val))
  .pipe(z.string().url("Insira um endereço de site válido (ex: seu-site.com.br)").or(z.literal("")));

// Multi URL string validator (max 5 URLs, one per line)
export const multiUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      const lines = val.split("\n").map((line) => line.trim()).filter(Boolean);
      if (lines.length > 5) return false;
      
      const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;
      return lines.every((line) => urlRegex.test(sanitizeUrl(line)));
    },
    {
      message: "Por favor, insira até 5 URLs válidas, uma por linha.",
    }
  );

// Individual step schemas for progressive validation
export const stepSchemas = {
  welcome: z.object({}),
  
  // 1.1 - Sobre você
  clientName: z.object({
    client_name: z
      .string()
      .min(2, "Como podemos te chamar? Digite pelo menos 2 caracteres.")
      .max(100, "O nome inserido é longo demais."),
  }),

  // 1.2 - Contato
  clientContact: z.object({
    email: z
      .string()
      .min(1, "O e-mail é obrigatório.")
      .email("Por favor, insira um e-mail válido.")
      .refine((email) => !isDisposableEmail(email), {
        message: "Por favor, use um e-mail corporativo ou pessoal válido (domínios temporários não são permitidos).",
      }),
    whatsapp: z
      .string()
      .min(1, "O WhatsApp é obrigatório para contato.")
      .regex(/^\(\d{2}\) \d{5}-\d{4}$/, "Formato inválido. Use (11) 99999-9999."),
    preferred_channel: z.enum(["email", "whatsapp"]),
  }),

  // 1.3 - Sobre a empresa
  clientCompany: z.object({
    company_name: z
      .string()
      .min(2, "O nome da empresa ou projeto é obrigatório.")
      .max(100),
    company_url: z
      .string()
      .trim()
      .transform((val) => sanitizeUrl(val))
      .pipe(z.string().url("Por favor, insira um site válido.").or(z.literal("")))
      .optional()
      .or(z.literal("")),
  }),

  // 2.1 - Tipo de LP
  lpType: z.object({
    lp_type: z.string().min(1, "Selecione uma das opções acima para continuar."),
  }),

  // 2.2 - Em uma frase (max 280 chars)
  projectGoal: z.object({
    project_goal: z
      .string()
      .min(10, "Por favor, descreva seu objetivo em pelo menos 10 caracteres.")
      .max(280, "Ops, você ultrapassou o limite sugerido de 280 caracteres. Seja direto."),
  }),

  // 2.3 - Público-alvo
  targetAudience: z.object({
    target_audience: z
      .string()
      .min(10, "Descreva seu público-alvo com mais detalhes (mínimo 10 caracteres).")
      .max(1000),
  }),

  // 2.4 - Diferencial
  differential: z.object({
    differential: z
      .string()
      .min(10, "Conta pra gente qual o seu principal diferencial (mínimo 10 caracteres).")
      .max(1000),
  }),

  // 3.1 - Métrica-chave
  keyMetric: z.object({
    key_metric: z.string().min(1, "Selecione a métrica que definirá o sucesso do projeto."),
    custom_metric: z.string().optional(),
  }).refine((data) => {
    if (data.key_metric === "Outro" && (!data.custom_metric || data.custom_metric.trim().length < 2)) {
      return false;
    }
    return true;
  }, {
    message: "Por favor, especifique qual é a outra métrica.",
    path: ["custom_metric"],
  }),

  // 3.2 - Meta numérica
  metricGoal: z.object({
    no_metric: z.boolean().optional(),
    metric_value: z.string().optional(),
    metric_period: z.string().optional(),
  }).refine((data) => {
    if (!data.no_metric) {
      if (!data.metric_value || data.metric_value.trim().length === 0) {
        return false;
      }
    }
    return true;
  }, {
    message: "Insira um valor numérico ou marque que ainda não possui uma meta.",
    path: ["metric_value"],
  }),

  // 3.3 - Status atual
  currentLp: z.object({
    current_lp_status: z.string().min(1, "Selecione uma das opções."),
    current_lp_url: z
      .string()
      .trim()
      .transform((val) => sanitizeUrl(val))
      .pipe(z.string().url("Por favor, insira uma URL válida para sua LP atual.").or(z.literal("")))
      .optional()
      .or(z.literal("")),
    current_lp_metrics: z.string().optional(),
  }).refine((data) => {
    if (data.current_lp_status.startsWith("Sim") && (!data.current_lp_url || data.current_lp_url.trim().length === 0)) {
      return false;
    }
    return true;
  }, {
    message: "Por favor, insira a URL da sua landing page atual.",
    path: ["current_lp_url"],
  }),

  // 4.1 - Referências visuais
  visualReferences: z.object({
    references: multiUrlSchema,
  }),

  // 4.2 - Tom da marca
  brandTone: z.object({
    brand_tone: z
      .array(z.string())
      .min(1, "Escolha pelo menos 1 tom de marca.")
      .max(3, "Selecione no máximo 3 tons de marca para manter o foco."),
  }),

  // 4.3 - O que evitar
  thingsToAvoid: z.object({
    things_to_avoid: z.string().max(1000).optional(),
  }),

  // 5.1 - Plataforma
  platform: z.object({
    platform: z.string().min(1, "Selecione a plataforma onde o site será publicado."),
    custom_platform: z.string().optional(),
  }).refine((data) => {
    if (data.platform === "Stack customizada da empresa" && (!data.custom_platform || data.custom_platform.trim().length === 0)) {
      return false;
    }
    return true;
  }, {
    message: "Por favor, especifique qual plataforma/stack customizada será usada.",
    path: ["custom_platform"],
  }),

  // 5.2 - Prazo
  timeline: z.object({
    timeline: z.string().min(1, "Selecione um prazo estimado."),
    deadline: z.string().optional().or(z.literal("")),
  }),

  // 5.3 - Orçamento
  budgetRange: z.object({
    budget_range: z.string().min(1, "Selecione a faixa de investimento em mente."),
  }),

  // 6 - Encerramento
  closing: z.object({
    additional_info: z.string().max(2000).optional(),
    attachments: z
      .array(
        z.object({
          name: z.string(),
          url: z.string(),
          size: z.number(),
        })
      )
      .optional()
      .default([]),
  }),
};

// The complete combined schema
export const fullBriefingSchema = z.object({
  client_name: z.string().min(2, "Nome é obrigatório"),
  email: z.string().email("E-mail inválido"),
  whatsapp: z.string().min(1, "WhatsApp é obrigatório"),
  preferred_channel: z.enum(["email", "whatsapp"]),
  company_name: z.string().min(2, "Empresa é obrigatória"),
  company_url: z.string().optional(),
  
  lp_type: z.string(),
  project_goal: z.string().min(10).max(280),
  target_audience: z.string().min(10),
  differential: z.string().min(10),
  
  key_metric: z.string(),
  custom_metric: z.string().optional(),
  metric_value: z.string().optional(),
  metric_period: z.string().optional(),
  no_metric: z.boolean().optional(),
  current_lp_status: z.string(),
  current_lp_url: z.string().optional(),
  current_lp_metrics: z.string().optional(),
  
  references: z.string().optional(),
  brand_tone: z.array(z.string()).min(1).max(3),
  things_to_avoid: z.string().optional(),
  
  platform: z.string(),
  custom_platform: z.string().optional(),
  timeline: z.string(),
  deadline: z.string().optional(),
  budget_range: z.string(),
  
  additional_info: z.string().optional(),
  attachments: z.array(
    z.object({
      name: z.string(),
      url: z.string(),
      size: z.number(),
    })
  ).optional().default([]),
});

export type BriefingFormValues = z.infer<typeof fullBriefingSchema>;
export type StepName = keyof typeof stepSchemas;
