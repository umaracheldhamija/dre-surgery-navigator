# Figma Make prompt (draft v0.1)

Paste the block below into a new Figma Make file. Build in rounds: round 1 = parent flow P0 to P4, round 2 = P5 to P10, round 3 = staff screens. Smaller rounds give better results than one giant prompt.

---

Build a clickable, mobile-first web prototype (390px wide, responsive up to desktop) for a free tool that helps parents of children with drug-resistant epilepsy learn about epilepsy surgery evaluation and ask a care navigator for help. This is a prototype for clinician feedback. Use only fake data and placeholder clinical text.

Users: parents and caregivers (primary, many reading in a second language, often on a phone), and a hospital social worker / navigator (staff view).

Tone and look: calm, warm, trustworthy, not clinical and not childish. Soft neutral background, one calm accent color, generous spacing, 16px minimum body text, 44px minimum tap targets, WCAG AA contrast. No images of surgery, incisions, operating rooms or brains. Use simple friendly illustrations or icons of families and steps instead.

Global:
- A language toggle in the header switches every string between English and Spanish. Store all copy in one strings object with en and es keys. Mark Spanish as "Draft translation" in a small footer note.
- A persistent "Talk to a person" button.
- A "Show review tags" switch in the footer. When on, every block of clinical text shows a small yellow tag "Clinical review needed". This is for the clinician reviewing the prototype.
- No login for parents. Progress is kept in local state only.

Parent screens (in order):
P0 Choose language: two large buttons, English and Español.
P1 Welcome: headline "Learn about epilepsy surgery for your child, at your own pace." Line: "This does not sign your child up for surgery." Two buttons: "Learn first" and "Start check-in".
P2 Where are you now?: single choice cards:
 1 My child still has seizures even with medicine. No one has talked to us about surgery.
 2 A doctor mentioned surgery, but we haven't started tests.
 3 We are doing tests now.
 4 We were told surgery might be an option and we are deciding.
 5 I'm not sure.
 Helper text: "There's no wrong answer. This only changes what we show you first."
P3 Learn hub: topic cards reordered by the P2 answer: What is drug-resistant epilepsy?, Is surgery an option for my child?, The evaluation steps, What surgery can and can't do, Common worries, Costs insurance and travel help, Questions to ask your doctor, Stories from families. Each topic page uses placeholder text in square brackets.
P4 The evaluation steps: a vertical timeline of 8 expandable steps with placeholder names [Step 1: Referral] through [Step 8: Family meeting about options]. Each step expands to: What it is, Why it's done, How long, What to bring, Who you'll meet, Help available. Show "You are here" based on the P2 answer.
P5 Common worries: expandable cards, worry as the title, "[What's true: clinical review]" as the body, and "Ask your team" at the end of each.
P6 Study consent: short plain summary in placeholder brackets, link "Read the full form", buttons "Yes, I'd like to take part" and "Not now, keep learning".
P7 Questionnaire: 4 parts with a progress bar, one question per screen, Back and Next, "Save and finish later". Parts: Your child's care so far, What you know about treatment options, What makes it hard (multi-select: insurance, transportation, distance, language, understanding medical information, coordinating appointments, time off work, other), About your family (optional). Use placeholder questions.
P8 Your next steps: a checklist built from answers plus help cards matched to the barriers chosen. Fixed line: "This is not a medical decision. Your care team decides what's right for your child."
P9 Ask for help: form with best way to reach you (call, text, email), language, best time, okay to leave a message.
P10 What happens now: "[Navigator] will contact you within [X days]." plus an emergency line placeholder.

Staff screens (reached from a small "Staff" link in the footer):
S1 Sign in (mock, any input works).
S2 Families: table/list of 8 fake families with language, top barriers as chips, status (New, Contacted, Referred, Evaluation scheduled, Closed) and days waiting. Filters by status and language.
S3 Family detail: answers summary, barriers, contact preferences, notes field, status dropdown, referral log.
S4 Study numbers: simple cards and bar charts with fake numbers for visits, check-ins started, check-ins finished, barrier frequency, and families linked to evaluation.
