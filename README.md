# DRE Surgery Navigator (working name)

**Private.** Prototype phase. Do not share outside the study team.

A family-facing web platform for a proposed pilot study on access to epilepsy surgery for children with drug-resistant epilepsy (DRE). It helps parents understand surgery and the evaluation steps, records the barriers they face, and connects interested families to specialist evaluation at a Level IV NAEC epilepsy center.

## Who it's for

- **Parents and caregivers** of children with DRE (primary). English and Spanish first, more languages later.
- **Study social worker / navigator** (secondary). Sees who asked for help and what is in their way.
- **Study lead (neurosurgery)**. Reviews and approves all clinical content.

## What the full platform should do

1. **Learn:** plain-language education on epilepsy surgery and the evaluation steps, shaped by where the family is now.
2. **Tell us:** the study questionnaire (surgical counseling received, treatment knowledge, place in the care pathway, barriers such as insurance, transport, distance, language, health literacy and care coordination).
3. **Next steps:** a personal checklist and a way to ask the navigator for help with referral. Never a candidacy verdict.
4. **Staff view:** requests, barriers and follow-up status for the navigator.

## This phase: clickable prototype

- **Goal:** a prototype the study lead can click through and comment on.
- **Tool:** Figma Make (fast, clickable, shareable to one person by email).
- **In scope:** parent flow in English and Spanish, 2 to 3 staff screens, placeholder clinical content.
- **Out of scope:** real data, accounts, a database, live referrals, final translations.

## Privacy, IRB and HIPAA

- The prototype uses **fake data only**. No real patient or family information goes into Figma, GitHub or any AI tool.
- The real platform will collect research data about children. It needs IRB approval, a consent design approved by the IRB, and a HIPAA-compliant data store chosen with the study lead's institution. Those decisions belong to the study lead and the IRB.
- Every clinical statement is a placeholder until the study lead approves it.
- Spanish copy in the prototype is a draft. Real use needs a qualified medical translator.
- Before any portfolio use: the study lead's permission, and institution names removed.

## Repo structure

```
docs/
  screen-map.md          parent and staff screens
  content-outline.md     all copy, with clinical review flags
  figma-make-prompt.md   prompt used to generate the prototype
  decisions.md           design decisions and why
design/                  exports and prototype links
prototype/               later: code, if we move past Figma Make
```

## Roadmap

1. **Understand:** read the study plan, list questions for the study lead.
2. **Prototype:** Figma Make, English and Spanish, fake data.
3. **Feedback:** share with the study lead, revise.
4. **Test:** quick tests with a few parents or navigators, only as the study lead and IRB allow.
5. **Build (if funded):** coded app, approved data capture, certified translation.
6. **Case study:** portfolio write-up, with permission.

## Open questions

- Does the study lead want the prototype for the funding application itself, or for after funding?
- Can parents read the education content before consenting to the study?
- Which evaluation steps and wait times should the timeline show?
- Will the navigator contact families by phone, text or both?
- Which data system will the institution require?

## Status

Phase 1, drafting. Nothing built yet.
