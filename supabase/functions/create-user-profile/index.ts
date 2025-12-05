import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { userId, email, fullName, phone, role } = await req.json();

    if (!userId || !email || !fullName || !role) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate verification token first
    const verificationToken = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // Create user profile with verification token
    const { data: userData, error: profileError } = await supabaseAdmin.from('users').insert({
      id: userId,
      email: email,
      full_name: fullName,
      phone: phone,
      role: role,
      email_verified: false,
      verification_token: verificationToken,
      verification_token_expires: expiresAt.toISOString(),
    }).select().single();

    if (profileError) {
      // If user already exists (duplicate), just update the verification token
      if (profileError.code === '23505') {
        await supabaseAdmin.from('users').update({
          verification_token: verificationToken,
          verification_token_expires: expiresAt.toISOString(),
        }).eq('id', userId);
      } else {
        console.error('Profile creation error:', profileError);
        throw new Error(`Failed to create user profile: ${profileError.message}`);
      }
    }

    // Wait a moment to ensure user record is committed
    await new Promise(resolve => setTimeout(resolve, 100));

    // Create default email preferences (only after user exists)
    const { error: prefsError } = await supabaseAdmin.from('email_preferences').insert({
      user_id: userId,
      booking_notifications: true,
      maintenance_notifications: true,
      review_notifications: true,
      marketing_emails: false,
    });

    if (prefsError && prefsError.code !== '23505') {
      console.error('Email preferences error:', prefsError);
      // Don't fail the whole signup if email preferences fail
      // User can set them later
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        verificationToken: verificationToken 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});