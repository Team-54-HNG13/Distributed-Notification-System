import { TemplateService } from '../services/templateService.js';
import { pool } from '../db.js';

const TEMPLATES = [
  // ─── OTP ───────────────────────────────────────────────────────────────────
  {
    name: 'email-otp',
    language: 'en',
    subject: 'Your Prokip Verification Code',
    content: `Hi there,

Your Prokip verification code is: {{ otp }}

This code is valid for 10 minutes. Do not share it with anyone.

— The Prokip Team`,
  },
  {
    name: 'whatsapp-otp',
    language: 'en',
    subject: null,
    content: `Hi! Your Prokip verification code is *{{ otp }}*. Valid for 10 minutes. Do not share it with anyone.`,
  },
  {
    name: 'sms-otp',
    language: 'en',
    subject: null,
    content: `Your Prokip OTP is {{ otp }}. Valid for 10 minutes. Do not share.`,
  },

  // ─── Agent onboarding ──────────────────────────────────────────────────────
  {
    name: 'agent-welcome',
    language: 'en',
    subject: 'Welcome to Prokip, {{ agent_name }}!',
    content: `Hi {{ agent_name }},

Welcome to the Prokip family! 🎉

You're now part of a growing community of agents building successful businesses with Prokip's tools and support.

Here's what you can do next:
- Complete your profile and KYC verification
- Explore your dashboard and set up your leads
- Start booking discovery calls with prospects

If you have any questions, our support team is always ready to help.

Welcome aboard!
— The Prokip Team`,
  },

  // ─── KYC ──────────────────────────────────────────────────────────────────
  {
    name: 'kyc-approved',
    language: 'en',
    subject: 'Your KYC Verification Has Been Approved',
    content: `Hi {{ agent_name }},

Great news! Your identity verification (KYC) has been approved.

You now have full access to all Prokip agent features including lead management, appointment booking, and commission tracking.

Log in to your dashboard to get started.

— The Prokip Team`,
  },
  {
    name: 'kyc-rejected',
    language: 'en',
    subject: 'KYC Verification — Action Required',
    content: `Hi {{ agent_name }},

Unfortunately, we were unable to verify your identity at this time.

Reason: {{ reason }}

Please log in to your Prokip dashboard and resubmit your KYC documents. If you believe this is an error or need assistance, please contact our support team.

— The Prokip Team`,
  },

  // ─── Leads ────────────────────────────────────────────────────────────────
  {
    name: 'lead-reminder',
    language: 'en',
    subject: 'Reminder: Follow Up With {{ lead_name }}',
    content: `Hi there,

This is a reminder to follow up with {{ lead_name }} regarding their {{ type }} scheduled on {{ date }} at {{ time }}.{{ note_section }}

Log in to Prokip to view their details and take action.

— The Prokip Team`,
  },

  // ─── Trial ────────────────────────────────────────────────────────────────
  {
    name: 'trial-expiring',
    language: 'en',
    subject: 'Your Prokip Trial Ends in {{ days_left }} Day(s)',
    content: `Hi {{ agent_name }},

Your free trial for {{ business_name }} is expiring soon.

Trial ends: {{ trial_ends_at }}
Days remaining: {{ days_left }}

To keep access to all Prokip features without interruption, please upgrade your subscription before the trial ends.

Log in to your dashboard to upgrade.

— The Prokip Team`,
  },

  // ─── Finance ─────────────────────────────────────────────────────────────
  {
    name: 'payment-received',
    language: 'en',
    subject: 'Payment Received — {{ amount }} {{ currency }}',
    content: `Hi {{ agent_name }},

We've received a payment from {{ business_name }}.

Amount: {{ amount }} {{ currency }}
Reference: {{ reference }}
Date: {{ paid_at }}

This payment has been recorded in your Prokip dashboard.

— The Prokip Team`,
  },
  {
    name: 'commission-earned',
    language: 'en',
    subject: 'You Earned a Commission of {{ commission_amount }} {{ currency }}',
    content: `Hi {{ agent_name }},

Congratulations! You've earned a commission on a recent payment.

Commission: {{ commission_amount }} {{ currency }}
Rate: {{ rate }}%
Payment Amount: {{ payment_amount }} {{ currency }}
Lead Type: {{ lead_type }}
Business: {{ business_name }}

Your commission will be reflected in your earnings dashboard.

— The Prokip Team`,
  },

  // ─── Support ──────────────────────────────────────────────────────────────
  {
    name: 'ticket-created',
    language: 'en',
    subject: 'Support Ticket #{{ ticket_no }} Created',
    content: `Hi {{ user_name }},

Your support ticket has been created successfully.

Ticket No: #{{ ticket_no }}
Subject: {{ subject }}
Priority: {{ priority }}

Our support team will review and respond as soon as possible. You'll receive an email when there's a reply.

— The Prokip Team`,
  },
  {
    name: 'ticket-reply',
    language: 'en',
    subject: 'New Reply on Ticket #{{ ticket_no }}',
    content: `Hi {{ user_name }},

There's a new reply on your support ticket.

Ticket No: #{{ ticket_no }}
Subject: {{ subject }}

Please log in to your Prokip dashboard to view the reply and respond if needed.

— The Prokip Team`,
  },

  // ─── Academy ──────────────────────────────────────────────────────────────
  {
    name: 'quiz-passed',
    language: 'en',
    subject: 'Congratulations! You Passed {{ module_title }}',
    content: `Hi {{ user_name }},

You've passed the quiz for {{ module_title }}! 🎉

Score: {{ score_percent }}%
XP Earned: +{{ xp_awarded }}

Keep up the great work! Continue your learning journey in the Prokip Academy.

— The Prokip Team`,
  },

  // ─── Appointments ─────────────────────────────────────────────────────────
  {
    name: 'appointment-confirmation',
    language: 'en',
    subject: 'Your {{ appointment_type }} with {{ agent_name }} is Confirmed',
    content: `Hi {{ prospect_name }},

Your appointment has been confirmed! Here are the details:

Appointment Type: {{ appointment_type }}
Date: {{ appointment_date }}
Time: {{ appointment_time }}
Your Agent: {{ agent_name }}
Meeting Link: {{ meet_link }}

Please save this link and join a few minutes before your scheduled time.

If you need to reschedule or have questions, please contact your agent directly.

Looking forward to speaking with you!

— The Prokip Team`,
  },
  {
    name: 'appointment-request',
    language: 'en',
    subject: null,
    content: `Hi {{ agent_name }}! 👋

You have a new booking request from *{{ prospect_name }}*.

📅 Type: *{{ appointment_type }}*
📆 Date: *{{ appointment_date }}*
🕐 Time: *{{ appointment_time }}*

Please log into Prokip to review and confirm the appointment.`,
  },
  {
    name: 'appointment-cancelled',
    language: 'en',
    subject: null,
    content: `Hi {{ prospect_name }},

Your *{{ appointment_type }}* with {{ agent_name }} has been cancelled.

If you'd like to reschedule, please contact your agent or book a new appointment through your original link.

— Prokip`,
  },
  {
    name: 'appointment-reminder',
    language: 'en',
    subject: null,
    content: `Hi {{ prospect_name }}! ⏰

Reminder: You have a *{{ appointment_type }}* with *{{ agent_name }}* tomorrow.

📆 Date: *{{ appointment_date }}*
🕐 Time: *{{ appointment_time }}*
🔗 Join here: {{ meet_link }}

We look forward to speaking with you!

— Prokip`,
  },
];

export async function seedTemplates() {
  console.log('Seeding Prokip notification templates...');
  for (const tpl of TEMPLATES) {
    const result = await TemplateService.upsert(tpl);
    console.log(`  ✓ ${result.name}`);
  }
  console.log('Done seeding templates.');
}

if (process.argv[1].endsWith('prokip_templates.js')) {
  const { initDatabase } = await import('../db.js');
  await initDatabase();
  await seedTemplates();
  await pool.end();
}
