# DRE Surgery Navigator

A family-facing web platform to help children with **drug-resistant epilepsy (DRE)** get evaluated for epilepsy surgery. It explains surgery and the evaluation steps in plain language, captures the barriers families face, and connects interested families with a specialist epilepsy center. It's being designed for a proposed pilot study.

## Who it's for

- **Parents and caregivers** of children with DRE, in English and Spanish to start.
- **A study navigator (social worker)**, who sees which families asked for help and what's in their way.
- **The clinical lead**, who reviews and approves all medical content.

## What it does

1. **Learn:** plain-language education on epilepsy surgery and the evaluation steps, shaped by where the family is in the process.
2. **Tell us:** a short questionnaire about counseling received, treatment knowledge, and barriers such as insurance, transport, distance, language, health literacy and care coordination.
3. **Next steps:** a personal checklist and a way to ask the navigator for help with a referral. It never tells a family whether their child is a candidate.
4. **Staff view:** requests, barriers and follow-up status for the navigator.

## The prototype

A clickable prototype in code (**React + TypeScript + Vite**) covering the parent flow in English and Spanish and the navigator's staff screens. Everything in it is **fake data**.

```bash
cd prototype
npm install
npm run dev
```

## Designing for privacy

- No real patient or family information goes into the prototype, GitHub or any AI tool.
- The real platform will need IRB approval, an IRB-approved consent flow and a HIPAA-compliant data store.
- All clinical content is placeholder until the clinical lead approves it, and Spanish copy will go to a qualified medical translator.

## Repo structure

```
docs/        screen map, content outline, design references, and the prompt behind the first draft
prototype/   the clickable React + TypeScript prototype
```

## Status

Early stage: the concept and a working prototype. The pilot study is pending funding and approval.
