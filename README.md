# Sistema de Briefing · Mug Studio

Sistema web conversacional de alta fidelidade para captação, validação, e pré-qualificação de briefings de clientes do Mug Studio. O sistema elimina fluxos manuais de discovery, coletando 70% das informações essenciais antes da primeira reunião comercial.

---

## 🛠️ Stack Técnica

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Estilização:** Tailwind CSS 4 (estética absoluta preto e branco, sem cantos arredondados, bordas afiadas e puras)
- **Banco de dados:** Supabase (PostgreSQL + Auth via Magic Link)
- **Animações:** Framer Motion (transições horizontais de 400ms baseadas em curvas Bezier)
- **Validação de Formulário:** React Hook Form + Zod (progressive multi-step parsing)
- **Serviço de E-mails:** Resend (transactional mail dispatch)
- **Hospedagem:** Vercel (CI/CD nativo via GitHub)

---

## 📐 Estrutura Visual Mug Studio

- **Paleta Absoluta:** Preto `#000000` e Branco `#FFFFFF`. Cinza sutil (`#0A0A0A`, `#F5F5F5`, `#888888`) permitido apenas para meta-informação e linhas guia de hierarquia.
- **Tipografia:** Syne (Extra Bold para títulos robustos, Bold para labels de formulário, Regular para corpo).
- **Sem rounded-corners:** `border-radius: 0px` forçado globalmente.
- **Sem Sombras e Efeitos de Elevação:** Foco total em bordas lineares sólidas de alta intensidade.
- **Validações Limpas:** Erros são renderizados em Syne Bold preto sob o campo (sem colorações vermelhas ou verdes).

---

## 💾 Variáveis de Ambiente (`.env.local`)

Crie o arquivo `.env.local` na raiz do projeto com as seguintes chaves de integração:

```env
# Supabase (Configuração Pública Frontend)
NEXT_PUBLIC_SUPABASE_URL=seu-projeto-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=seu-projeto-supabase-anon-key

# Supabase (Configuração de Serviço Privada)
SUPABASE_SERVICE_ROLE_KEY=sua-chave-de-servico-supabase

# Disparo de e-mails via Resend
RESEND_API_KEY=sua-chave-api-resend
STUDIO_EMAIL=contato@mug.studio
```

*Nota: Em ambientes locais de teste, se as chaves do Supabase e do Resend não forem fornecidas, o sistema entrará automaticamente no **Modo de Simulação (Zero Config)**, exibindo briefings realistas simulados e logs informativos no terminal, prevenindo quebras na interface.*

---

## 🗄️ Configuração do Banco de Dados (Supabase)

Execute o seguinte script SQL no painel de consultas do seu Supabase para criar a estrutura de dados:

```sql
-- Criar tabela de briefings
CREATE TABLE IF NOT EXISTS briefings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  briefing_number TEXT UNIQUE NOT NULL, -- Formato MUG-BR-XXXX
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'novo', -- novo, em_analise, proposta_enviada, fechado, descartado
  
  -- Identificação
  client_name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT,
  preferred_channel TEXT,
  company_name TEXT,
  company_url TEXT,
  
  -- Projeto
  lp_type TEXT,
  project_goal TEXT,
  target_audience TEXT,
  differential TEXT,
  
  -- Objetivos
  key_metric TEXT,
  metric_value TEXT,
  metric_period TEXT,
  current_lp_status TEXT,
  current_lp_url TEXT,
  current_lp_metrics TEXT,
  
  -- Estética
  references TEXT,
  brand_tone TEXT[], -- Array de tons selecionados
  things_to_avoid TEXT,
  
  -- Logística
  platform TEXT,
  custom_platform TEXT,
  timeline TEXT,
  deadline DATE,
  budget_range TEXT,
  
  -- Encerramento
  additional_info TEXT,
  attachments JSONB DEFAULT '[]', -- Array de URLs de arquivos anexados
  
  -- Metadata técnica
  ip_address TEXT,
  user_agent TEXT,
  referer TEXT
);

-- Indexação para buscas aceleradas
CREATE INDEX IF NOT EXISTS briefings_status_idx ON briefings(status);
CREATE INDEX IF NOT EXISTS briefings_created_at_idx ON briefings(created_at DESC);
```

---

## ⚡ Fluxos de Experiência e Recursos

1. **Auto-save (Persistência Local):** O progresso é salvo no `localStorage` do navegador a cada transição de tela. Se o cliente fechar a aba acidentalmente, ele retoma o preenchimento de onde parou em até 30 dias com um splash-screen de recuperação.
2. **Navegação por Teclado:**
   - `Enter`: Avança para a próxima etapa (se os campos atuais forem válidos). Bloqueado automaticamente dentro de inputs de área de texto (`textarea`).
   - `Esc`: Volta para a tela anterior.
3. **Dropzone de Arquivos Inteligente:** Arraste e solte arquivos na etapa 6.0 com animações dinâmicas de borda. Validação de peso (máximo 10MB) e extensões (`.pdf`, `.jpg`, `.png`).
4. **Validador de E-mails Descartáveis:** Integração nativa para bloquear e-mails corporativos descartáveis ou temporários utilizando a lista `disposable-email-domains`.
5. **Máscara de WhatsApp Nativa:** Formatação em tempo real seguindo o padrão de máscara brasileiro: `(11) 99999-9999`.

---

## 🚀 Como Executar Localmente

Como o projeto utiliza uma instalação isolada e portátil de Node.js no ambiente sandbox, execute os seguintes comandos para rodar o servidor de desenvolvimento local:

1. **Iniciar servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
2. **Realizar compilação de produção (build):**
   ```bash
   npm run build
   ```
3. **Executar a build localmente:**
   ```bash
   npm run start
   ```

---

## 🗺️ Roadmap de Evoluções (v2)

Para próximas iterações do produto, recomendamos as seguintes melhorias:

- **Calendly Integrado:** Ao final do envio do briefing, oferecer agendamento em tempo real de uma call de alinhamento rápido de 15 minutos.
- **IA Proposal Generator:** Criação de propostas comerciais automatizadas em PDF, alimentadas pelas respostas coletadas no briefing e enviadas de forma assíncrona.
- **Lead Qualification Score:** Algoritmo de inteligência artificial ou regras lógicas pontuando a maturidade do lead com base nas faixas de orçamento, prazo, e nível de clareza das dores.
- **Painel de Abandono (Analytics):** Registro de taxa de abandono por etapa para identificar perguntas com maior nível de desistência e otimizar conversões do funil.
- **Alertas no Slack/Discord:** Webhook assíncrono disparando notificações ricas no canal interno do Mug Studio sempre que um briefing for registrado ou mudar de status.
