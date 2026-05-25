import { NextRequest, NextResponse } from "next/server";
import { fullBriefingSchema } from "@/lib/schemas";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY || "";
const studioEmail = process.env.STUDIO_EMAIL || "contato@mug.studio";

// Initialize Resend if key exists
const resend = resendApiKey ? new Resend(resendApiKey) : null;

// Initialize Supabase Service Role (Admin) client to bypass Row Level Security (RLS) policies on the server side
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const supabaseAdmin = (supabaseUrl && serviceRoleKey)
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Validate payload with Zod
    const validation = fullBriefingSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Dados de briefing inválidos.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // 2. Generate a random unique briefing number (format: MUG-BR-XXXX)
    // Suffix is a random 4-digit number for serverless concurrency
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const briefingNumber = `MUG-BR-${randomSuffix}`;

    // 3. Extract client metadata
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";
    const referer = req.headers.get("referer") || "";

    // 4. Save to Supabase (if configured)
    const isSupabaseConfigured = !!supabaseAdmin;
    let dbResult = null;

    if (isSupabaseConfigured && supabaseAdmin) {
      const { data: insertedData, error: dbError } = await supabaseAdmin
        .from("briefings")
        .insert([
          {
            briefing_number: briefingNumber,
            client_name: data.client_name,
            email: data.email,
            whatsapp: data.whatsapp,
            preferred_channel: data.preferred_channel,
            company_name: data.company_name,
            company_url: data.company_url,
            lp_type: data.lp_type,
            project_goal: data.project_goal,
            target_audience: data.target_audience,
            differential: data.differential,
            key_metric: data.key_metric,
            metric_value: data.metric_value,
            metric_period: data.metric_period,
            current_lp_status: data.current_lp_status,
            current_lp_url: data.current_lp_url,
            current_lp_metrics: data.current_lp_metrics,
            references: data.references,
            brand_tone: data.brand_tone,
            things_to_avoid: data.things_to_avoid,
            platform: data.platform,
            custom_platform: data.custom_platform,
            timeline: data.timeline,
            deadline: data.deadline && data.deadline.trim() !== "" ? new Date(data.deadline) : null,
            budget_range: data.budget_range,
            additional_info: data.additional_info,
            attachments: data.attachments || [], // Native Array insertion for JSONB
            ip_address: ip,
            user_agent: userAgent,
            referer: referer,
            status: "novo",
          },
        ])
        .select()
        .single();

      if (dbError) {
        console.error("Erro ao salvar briefing no Supabase:", dbError);
        throw new Error(dbError.message || "Erro no banco de dados.");
      } else {
        dbResult = insertedData;
      }
    } else {
      console.warn("Supabase não está configurado. O briefing foi simulado com sucesso.");
    }

    // 5. Send Transactional Emails with Resend
    if (resend) {
      try {
        // Send email to the CLIENT
        await resend.emails.send({
          from: "Mug Studio <briefing@mug.studio>",
          to: data.email,
          subject: `Briefing Recebido — ${briefingNumber}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #000; border-radius: 0px;">
              <h1 style="font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: #000; margin-bottom: 20px;">BRIEFING RECEBIDO.</h1>
              <p style="font-size: 14px; color: #555; line-height: 1.6; margin-bottom: 30px;">
                Olá, ${data.client_name}.<br/><br/>
                Seu briefing foi recebido e registrado sob o número <strong>${briefingNumber}</strong>. A gente vai ler com calma todas as respostas e responder em até 24 horas úteis com uma proposta comercial ou dúvidas adicionais.
              </p>
              <div style="border-top: 1px solid #eee; padding-top: 20px; font-size: 11px; color: #888;">
                MUG STUDIO · Roteiro conversacional de briefings.
              </div>
            </div>
          `,
        });

        // Send notification email to the STUDIO (Mug Team)
        await resend.emails.send({
          from: "Mug Briefing <briefing@mug.studio>",
          to: studioEmail,
          subject: `Novo Briefing Recebido: ${data.company_name} — ${briefingNumber}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #000; border-radius: 0px;">
              <h1 style="font-size: 20px; font-weight: 800; color: #000; margin-bottom: 20px;">NOVO BRIEFING DE PROJETO</h1>
              <p style="font-size: 14px; line-height: 1.6; color: #111;">
                <strong>Cliente:</strong> ${data.client_name}<br/>
                <strong>Empresa:</strong> ${data.company_name}<br/>
                <strong>E-mail:</strong> ${data.email}<br/>
                <strong>WhatsApp:</strong> ${data.whatsapp} (${data.preferred_channel === "whatsapp" ? "Preferência" : "Secundário"})<br/>
                <strong>Código:</strong> ${briefingNumber}
              </p>
              <h3 style="border-bottom: 1px solid #000; padding-bottom: 5px; margin-top: 30px;">Resumo do Projeto</h3>
              <p style="font-size: 14px; line-height: 1.6; color: #333;">
                <strong>Tipo de LP:</strong> ${data.lp_type}<br/>
                <strong>Objetivo em uma frase:</strong> "${data.project_goal}"<br/>
                <strong>Investimento estimado:</strong> ${data.budget_range}<br/>
                <strong>Prazo esperado:</strong> ${data.timeline}
              </p>
              <div style="margin-top: 40px; padding: 15px; background: #f9f9f9; border: 1px solid #eee; text-align: center;">
                <a href="${referer.replace(/\/briefing.*/, "/admin")}" style="color: #000; font-weight: bold; text-decoration: underline; font-size: 14px;">
                  VISUALIZAR NO PAINEL ADMIN MUG →
                </a>
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error("Erro ao enviar e-mails via Resend:", emailError);
      }
    } else {
      console.warn("Resend não está configurado. O disparo de e-mails foi simulado.");
    }

    return NextResponse.json({
      success: true,
      briefing_number: briefingNumber,
      message: "Briefing recebido e gravado com sucesso.",
    });
  } catch (error: any) {
    console.error("Erro no processamento do briefing:", error);
    return NextResponse.json(
      { message: "Erro interno no servidor ao processar o briefing.", error: error.message },
      { status: 500 }
    );
  }
}
