-- Add skipped flag to emails_sent
alter table emails_sent add column if not exists skipped boolean not null default false;

-- Seed the 5-step email sequence templates
insert into email_templates (name, step, days_after_session, subject_prompt, body_prompt) values
(
  'Day 1 - Thank You',
  1,
  1,
  'Write a warm, personalized subject line for a thank-you email to this HBOT patient after their session. Keep it under 60 characters.',
  'Write a warm 2-3 sentence thank-you email for this patient who just completed a hyperbaric oxygen therapy session. Use their first name. Express genuine appreciation and wish them well on their wellness journey.'
),
(
  'Day 3 - Check In',
  2,
  3,
  'Write a friendly check-in subject line for this HBOT patient, 3 days after their session. Keep it under 60 characters.',
  'Write a friendly 3-4 sentence check-in email for this patient, 3 days after their HBOT session. Use their first name. Ask how they are feeling and invite them to reply with any questions or feedback. Let them know the team is here for them.'
),
(
  'Day 5 - Review Request',
  3,
  5,
  'Write a subject line kindly asking this HBOT patient for a Google review. Keep it under 60 characters.',
  'Write a 3-4 sentence email politely asking this patient for a Google review of the clinic. Use their first name. Mention that reviews help other people discover the clinic. Include the link exactly as: [GOOGLE_REVIEW_LINK]. Keep the tone grateful and low-pressure.'
),
(
  'Day 14 - Referral',
  4,
  14,
  'Write a subject line for a referral program email to this HBOT patient. Keep it under 60 characters.',
  'Write a 3-4 sentence email introducing this patient to a referral program. Use their first name. Explain that they can share their personal referral code with friends and family who might benefit from HBOT. Show the code exactly as: [REFERRAL_CODE]. Keep it warm and appreciative.'
),
(
  'Day 30 - Re-engagement',
  5,
  30,
  'Write a subject line for a re-engagement email to this HBOT patient who has not returned in 30 days. Keep it under 60 characters.',
  'Write a 4-5 sentence re-engagement email for this patient who has not returned in 30 days. Use their first name. Share brief educational content about the benefits of consistent HBOT sessions without making specific medical claims. Include a call to action to book their next session using exactly: [BOOKING_LINK]. Keep the tone encouraging and informative.'
);
