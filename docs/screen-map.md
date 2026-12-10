# Screen map (draft v0.1)

Mobile first. No login for parents. Language toggle (EN / ES) and "Talk to a person" on every parent screen.

`[CR]` = needs the study lead's clinical review. `[IRB]` = wording must come from the IRB-approved consent.

## Parent flow

```
P0 Language ──> P1 Welcome ──┬──> P2 Where are you now? ──> P3 Learn hub ──> P4 Evaluation steps
                             │                                    │              P5 Common worries
                             │                                    │              P3a..P3f topic pages
                             └──> (Start check-in) ──────────────┴──> P6 Consent [IRB]
                                                                        │ yes          │ no
                                                                        v              v
                                                               P7 Questionnaire    P3 Learn hub (still open)
                                                                (4 short parts)
                                                                        v
                                                               P8 Your next steps
                                                                        v
                                                               P9 Ask for help
                                                                        v
                                                               P10 What happens now
```

| # | Screen | Purpose | Notes |
|---|---|---|---|
| P0 | Choose language | English or Español, big buttons | Remember choice |
| P1 | Welcome | What this is, who it's from, about how long it takes, "this does not sign you up for surgery" | Two paths: Learn first / Start check-in |
| P2 | Where are you now? | Parent picks the statement closest to them (see content outline) | Shapes P3 order and P8 checklist. Not a diagnosis |
| P3 | Learn hub | Topic cards, ordered by P2 answer | Read in any order, come back later |
| P3a | What is drug-resistant epilepsy? | Plain explanation | [CR] |
| P3b | Is surgery an option for my child? | Who gets evaluated, why early matters | [CR] Never says "your child is/isn't a candidate" |
| P4 | The evaluation steps | Step timeline: what, why, how long, what to bring, who you'll meet | Core of the study lead's request. [CR] every step |
| P3c | What surgery can and can't do | Types at a high level, outcomes framed honestly | [CR] |
| P5 | Common worries | Worry → what's true, with "ask your team" prompts | [CR] |
| P3d | Costs, insurance and travel help | What help exists | [CR] + navigator input |
| P3e | Questions to ask your child's doctor | Printable / shareable list | [CR] |
| P3f | Stories from families | Placeholder cards only | Real stories need consent |
| P6 | Study consent | Plain-language summary + full form link, yes/no | [IRB]. Saying no keeps Learn open |
| P7 | Questionnaire | 4 parts with progress bar: (1) care so far, (2) what you know about options, (3) what makes it hard, (4) about your family (optional items marked) | One question per screen on mobile. Save and come back |
| P8 | Your next steps | Checklist from P2 + P7: steps to ask about, help matched to barriers | No candidacy verdict. [CR] |
| P9 | Ask for help | Contact method, language, best time, okay to leave a message? | Goes to staff view |
| P10 | What happens now | Who will contact you and roughly when, what to do in an emergency | [CR] emergency line |

## Staff view (navigator)

| # | Screen | Purpose |
|---|---|---|
| S1 | Sign in | Mock only |
| S2 | Families | List of requests: language, top barriers, status (New, Contacted, Referred, Evaluation scheduled, Closed), days waiting. Fake data |
| S3 | Family detail | Answers summary, barriers flagged, contact preferences, notes, status change, referral log |
| S4 (optional) | Study numbers | The application's feasibility measures: visits, check-ins started and finished, barrier counts, families linked to evaluation. Fake data |

S4 is optional but maps one to one to the study's primary measures, so it may be the screen the study lead cares about most.
