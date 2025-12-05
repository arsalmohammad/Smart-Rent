import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailRequest {
  to: string;
  subject: string;
  type: 'welcome' | 'booking_new' | 'booking_confirmed' | 'booking_cancelled' | 'maintenance_new' | 'maintenance_updated' | 'review_new' | 'review_reply';
  data: any;
}

const getEmailTemplate = (type: string, data: any): string => {
  const baseStyle = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #14b8a6 100%); padding: 40px 20px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">SmartRent</h1>
      </div>
      <div style="padding: 40px 30px;">
  `;
  
  const footer = `
      </div>
      <div style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px; margin: 0 0 10px 0;">© 2024 SmartRent. All rights reserved.</p>
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">This is an automated message, please do not reply.</p>
      </div>
    </div>
  `;

  switch (type) {
    case 'welcome':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">Welcome to SmartRent! 🎉</h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Thank you for joining SmartRent! We're excited to help you ${data.role === 'tenant' ? 'find your perfect home' : 'manage your properties'}.
        </p>
        <div style="background-color: #f0fdfa; border-left: 4px solid #14b8a6; padding: 20px; margin: 20px 0;">
          <p style="color: #0f766e; font-size: 14px; margin: 0; line-height: 1.6;">
            <strong>Getting Started:</strong><br>
            ${data.role === 'tenant' 
              ? '• Browse available properties<br>• Submit booking requests<br>• Track maintenance requests<br>• Leave reviews'
              : '• Add your properties<br>• Manage bookings<br>• Handle maintenance requests<br>• Respond to reviews'
            }
          </p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            Go to Dashboard
          </a>
        </div>
      ` + footer;

    case 'booking_new':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">
          ${data.isLandlord ? 'New Booking Request 📅' : 'Booking Request Submitted ✅'}
        </h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          ${data.isLandlord 
            ? `You have received a new booking request for <strong>${data.propertyName}</strong>.`
            : `Your booking request for <strong>${data.propertyName}</strong> has been submitted successfully.`
          }
        </p>
        <div style="background-color: #f9fafb; border-radius: 12px; padding: 24px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Property:</td>
              <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600; text-align: right;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">${data.isLandlord ? 'Tenant:' : 'Status:'}</td>
              <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600; text-align: right;">${data.isLandlord ? data.tenantName : 'Pending'}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Start Date:</td>
              <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600; text-align: right;">${data.startDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">End Date:</td>
              <td style="padding: 8px 0; color: #111827; font-size: 14px; font-weight: 600; text-align: right;">${data.endDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Monthly Rent:</td>
              <td style="padding: 8px 0; color: #14b8a6; font-size: 18px; font-weight: 700; text-align: right;">$${data.price}</td>
            </tr>
          </table>
        </div>
        ${data.isLandlord ? `
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
            Please review and respond to this booking request in your dashboard.
          </p>
        ` : `
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
            The landlord will review your request and get back to you soon.
          </p>
        `}
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            View in Dashboard
          </a>
        </div>
      ` + footer;

    case 'booking_confirmed':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">Booking Confirmed! 🎉</h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Great news! Your booking for <strong>${data.propertyName}</strong> has been confirmed.
        </p>
        <div style="background-color: #f0fdf4; border-radius: 12px; padding: 24px; margin: 20px 0; border: 2px solid #86efac;">
          <div style="text-align: center; margin-bottom: 16px;">
            <span style="font-size: 48px;">✅</span>
          </div>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #166534; font-size: 14px;">Property:</td>
              <td style="padding: 8px 0; color: #166534; font-size: 14px; font-weight: 600; text-align: right;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #166534; font-size: 14px;">Move-in Date:</td>
              <td style="padding: 8px 0; color: #166534; font-size: 14px; font-weight: 600; text-align: right;">${data.startDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #166534; font-size: 14px;">Lease End:</td>
              <td style="padding: 8px 0; color: #166534; font-size: 14px; font-weight: 600; text-align: right;">${data.endDate}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #166534; font-size: 14px;">Monthly Rent:</td>
              <td style="padding: 8px 0; color: #14b8a6; font-size: 18px; font-weight: 700; text-align: right;">$${data.price}</td>
            </tr>
          </table>
        </div>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
          The landlord will contact you soon with next steps for move-in.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            View Booking Details
          </a>
        </div>
      ` + footer;

    case 'booking_cancelled':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">Booking Cancelled</h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Your booking for <strong>${data.propertyName}</strong> has been cancelled.
        </p>
        <div style="background-color: #fef2f2; border-radius: 12px; padding: 24px; margin: 20px 0; border: 2px solid #fca5a5;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #991b1b; font-size: 14px;">Property:</td>
              <td style="padding: 8px 0; color: #991b1b; font-size: 14px; font-weight: 600; text-align: right;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #991b1b; font-size: 14px;">Original Dates:</td>
              <td style="padding: 8px 0; color: #991b1b; font-size: 14px; font-weight: 600; text-align: right;">${data.startDate} - ${data.endDate}</td>
            </tr>
          </table>
        </div>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
          Don't worry! You can browse other available properties and submit new booking requests anytime.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            Browse Properties
          </a>
        </div>
      ` + footer;

    case 'maintenance_new':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">
          ${data.isLandlord ? 'New Maintenance Request 🔧' : 'Maintenance Request Submitted ✅'}
        </h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          ${data.isLandlord 
            ? `A new maintenance request has been submitted for <strong>${data.propertyName}</strong>.`
            : `Your maintenance request for <strong>${data.propertyName}</strong> has been submitted successfully.`
          }
        </p>
        <div style="background-color: #fff7ed; border-radius: 12px; padding: 24px; margin: 20px 0; border-left: 4px solid #f97316;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px;">Property:</td>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px; font-weight: 600; text-align: right;">${data.propertyName}</td>
            </tr>
            ${data.isLandlord ? `
            <tr>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px;">Tenant:</td>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px; font-weight: 600; text-align: right;">${data.tenantName}</td>
            </tr>
            ` : ''}
            <tr>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px;">Priority:</td>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px; font-weight: 600; text-align: right; text-transform: capitalize;">${data.priority}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px;">Status:</td>
              <td style="padding: 8px 0; color: #9a3412; font-size: 14px; font-weight: 600; text-align: right;">Pending</td>
            </tr>
          </table>
          <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #fed7aa;">
            <p style="color: #9a3412; font-size: 14px; margin: 0; font-weight: 600;">Description:</p>
            <p style="color: #9a3412; font-size: 14px; margin: 8px 0 0 0; line-height: 1.6;">${data.description}</p>
          </div>
        </div>
        ${data.isLandlord ? `
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
            Please review this request and update the status in your dashboard.
          </p>
        ` : `
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
            Your landlord has been notified and will address this issue soon.
          </p>
        `}
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            View Request
          </a>
        </div>
      ` + footer;

    case 'maintenance_updated':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">Maintenance Request Updated 🔄</h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          The status of your maintenance request for <strong>${data.propertyName}</strong> has been updated.
        </p>
        <div style="background-color: ${data.status === 'completed' ? '#f0fdf4' : '#eff6ff'}; border-radius: 12px; padding: 24px; margin: 20px 0; border-left: 4px solid ${data.status === 'completed' ? '#22c55e' : '#3b82f6'};">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: ${data.status === 'completed' ? '#166534' : '#1e40af'}; font-size: 14px;">Property:</td>
              <td style="padding: 8px 0; color: ${data.status === 'completed' ? '#166534' : '#1e40af'}; font-size: 14px; font-weight: 600; text-align: right;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: ${data.status === 'completed' ? '#166534' : '#1e40af'}; font-size: 14px;">New Status:</td>
              <td style="padding: 8px 0; color: ${data.status === 'completed' ? '#166534' : '#1e40af'}; font-size: 14px; font-weight: 600; text-align: right; text-transform: capitalize;">${data.status}</td>
            </tr>
          </table>
          <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid ${data.status === 'completed' ? '#bbf7d0' : '#bfdbfe'};">
            <p style="color: ${data.status === 'completed' ? '#166534' : '#1e40af'}; font-size: 14px; margin: 0; font-weight: 600;">Original Issue:</p>
            <p style="color: ${data.status === 'completed' ? '#166534' : '#1e40af'}; font-size: 14px; margin: 8px 0 0 0; line-height: 1.6;">${data.description}</p>
          </div>
        </div>
        ${data.status === 'completed' ? `
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
            🎉 Great news! The maintenance issue has been resolved. If you have any concerns, please contact your landlord.
          </p>
        ` : `
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
            Your landlord is working on resolving this issue. You'll receive another update when it's completed.
          </p>
        `}
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            View Details
          </a>
        </div>
      ` + footer;

    case 'review_new':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">New Review Received ⭐</h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          You've received a new review for <strong>${data.propertyName}</strong>.
        </p>
        <div style="background-color: #fefce8; border-radius: 12px; padding: 24px; margin: 20px 0; border-left: 4px solid #eab308;">
          <div style="margin-bottom: 16px;">
            <span style="color: #854d0e; font-size: 14px; font-weight: 600;">Rating:</span>
            <div style="margin-top: 8px;">
              ${Array(5).fill(0).map((_, i) => 
                `<span style="color: ${i < data.rating ? '#eab308' : '#d1d5db'}; font-size: 24px;">★</span>`
              ).join('')}
            </div>
          </div>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #854d0e; font-size: 14px;">Property:</td>
              <td style="padding: 8px 0; color: #854d0e; font-size: 14px; font-weight: 600; text-align: right;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #854d0e; font-size: 14px;">Reviewer:</td>
              <td style="padding: 8px 0; color: #854d0e; font-size: 14px; font-weight: 600; text-align: right;">${data.reviewerName}</td>
            </tr>
          </table>
          <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #fef08a;">
            <p style="color: #854d0e; font-size: 14px; margin: 0; font-weight: 600;">Review:</p>
            <p style="color: #854d0e; font-size: 14px; margin: 8px 0 0 0; line-height: 1.6;">${data.comment}</p>
          </div>
        </div>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 20px 0;">
          Consider replying to this review to show your appreciation and engage with your tenants.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            Reply to Review
          </a>
        </div>
      ` + footer;

    case 'review_reply':
      return baseStyle + `
        <h2 style="color: #111827; font-size: 24px; margin: 0 0 20px 0;">Landlord Replied to Your Review 💬</h2>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Hi ${data.name},
        </p>
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          The landlord has replied to your review for <strong>${data.propertyName}</strong>.
        </p>
        <div style="background-color: #f0fdfa; border-radius: 12px; padding: 24px; margin: 20px 0; border-left: 4px solid #14b8a6;">
          <p style="color: #0f766e; font-size: 14px; margin: 0 0 12px 0; font-weight: 600;">Your Review:</p>
          <div style="background-color: #ffffff; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
            <div style="margin-bottom: 8px;">
              ${Array(5).fill(0).map((_, i) => 
                `<span style="color: ${i < data.rating ? '#eab308' : '#d1d5db'}; font-size: 20px;">★</span>`
              ).join('')}
            </div>
            <p style="color: #4b5563; font-size: 14px; margin: 0; line-height: 1.6;">${data.comment}</p>
          </div>
          <p style="color: #0f766e; font-size: 14px; margin: 16px 0 12px 0; font-weight: 600;">Landlord's Reply:</p>
          <div style="background-color: #ffffff; border-radius: 8px; padding: 16px;">
            <p style="color: #4b5563; font-size: 14px; margin: 0; line-height: 1.6;">${data.reply}</p>
          </div>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="display: inline-block; background-color: #14b8a6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-weight: 600; font-size: 16px;">
            View Review
          </a>
        </div>
      ` + footer;

    default:
      return baseStyle + `
        <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
          You have a new notification from SmartRent.
        </p>
      ` + footer;
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { to, subject, type, data }: EmailRequest = await req.json();

    if (!RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const htmlContent = getEmailTemplate(type, data);

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'SmartRent <noreply@smartrent.com>',
        to: [to],
        subject: subject,
        html: htmlContent,
      }),
    });

    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Resend API error: ${error}`);
    }

    const result = await res.json();

    return new Response(
      JSON.stringify({ success: true, messageId: result.id }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error sending email:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});