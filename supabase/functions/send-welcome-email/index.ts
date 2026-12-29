// Supabase Edge Function: send-welcome-email
// Sends a no-reply registration confirmation email (no verification link required).
//
// Required Edge Function secrets (Supabase Dashboard -> Project Settings -> Edge Functions -> Secrets):
//   RESEND_API_KEY       - API key from resend.com
//   WELCOME_FROM_EMAIL   - e.g. "FrutGo <no-reply@yourdomain.com>" (verified sender domain)
//
// Built-in Supabase secrets used automatically:
//   SUPABASE_URL
//   SUPABASE_ANON_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const resendApiKey = Deno.env.get('RESEND_API_KEY') ?? '';
    const fromEmail = Deno.env.get('WELCOME_FROM_EMAIL') ?? '';

    if (!resendApiKey || !fromEmail) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Email service secrets (RESEND_API_KEY, WELCOME_FROM_EMAIL) are not configured.',
        }),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();

    if (userError || !user?.email) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const rawName =
      typeof body?.fullName === 'string' && body.fullName.trim()
        ? body.fullName.trim()
        : typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
          ? user.user_metadata.full_name.trim()
          : user.email.split('@')[0];

    const safeName = escapeHtml(rawName);
    const safeEmail = escapeHtml(user.email);

    const html = `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e2e1; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #006a3b, #268451); padding: 28px 24px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 800;">Welcome to FrutGo!</h1>
          <p style="margin: 8px 0 0; font-size: 13px; color: #d1fae5;">Fresh Fruits • On The Go</p>
        </div>
        <div style="padding: 28px 24px; color: #1c1b1b; line-height: 1.6; font-size: 14px;">
          <p style="margin-top: 0;">Hi <strong>${safeName}</strong>,</p>
          <p>Your new FrutGo account has been successfully registered with <strong>${safeEmail}</strong>.</p>
          <p>No email verification is required — your account is active and ready to use right away. You can browse fresh fruits, customize daily salad bowls, and place orders anytime.</p>
          <hr style="border: none; border-top: 1px solid #e5e2e1; margin: 24px 0;" />
          <p style="margin: 0; font-size: 12px; color: #6f7a70;">
            This is an automated <strong>no-reply</strong> registration confirmation email. Please do not reply directly to this message.
          </p>
        </div>
      </div>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [user.email],
        subject: 'Welcome to FrutGo — Your Registration is Confirmed',
        html,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return new Response(
        JSON.stringify({ ok: false, error: `Email provider error: ${errText}` }),
        {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected error sending email.',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
