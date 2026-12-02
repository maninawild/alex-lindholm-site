# Verified brand references — 2 December 2026

## Scope and implementation

Reviewed the complete public article archive (170 originals and their full translated counterparts), public content components, event partner records and private content rendering. Registry: 375 official destinations and 505 aliases, including Cyrillic names. Textual references use the shared renderer in both languages; the private renderer links after paragraph translation. Existing article navigation, profile links, explicit citations, share actions, buttons, forms, code, attributes and metadata remain intact. Seven missing partner URL fields are populated from verified registry entries. No original article text or publication dates are rewritten for this link release.

## Verification

The prebuild gate renders every published EN/RU article and rejects registered prose mentions left without links. Regression cases cover product aliases, Cyrillic names, ordinary words, code/forms/buttons, existing citations and repeated rendering. Run on the actual deployment build together with the existing full localization/image gates and Next.js TypeScript/build validation. Record actual deployment results in PR36; do not infer publication from this document.

Official destinations were checked against first-party pages, company-owned product pages, official organizer information or author-owned repositories. Root fetches may be blocked or JavaScript-only even when ownership is verified. Restrictions were observed for BBC, Haaretz, Grok, Blender, Ferrari, Starlink, KVK, VK, CB Insights, HelloMove, DeepLearning.AI, SPbU, Amazon and some social/app endpoints. Reachability of every external homepage is not claimed. Keep global entry points for geographic redirects; do not replace them with a crawler's country-specific destination.

## Editorial clarification pending

| Name | Why no automatic destination was assigned |
| --- | --- |
| With (Anton Neverov) | Multiple products share this name; event confirms role but not exact domain. |
| Lehava | JDC's St Petersburg programme is a candidate; confirm it is Alex's programme. |
| Founders Fellowship | Article supplies no organizer; several unrelated official programmes exist. |
| Founder’s Corner | Several publications; no author identified in source. |
| Movly | Source points to a Telegram account; relationship to WiseMove is not established. |
| Blaise | Candidate redirects to Hallance; primary rebrand identity is not fully established. |
| Abundance | Exact founder/company association not confirmed from a readable primary source. |
| Prometheus | Stealth-company identity and public website uncertain. |
| CID | Likely The Hague's Central Innovation District; acronym not expanded in source. |
| The Mint | BTV's official launch story identifies the accelerator, but its present dedicated destination is unavailable. |
| Situational Awareness | Explicit LP/fund and essay-title aliases are linked separately; bare name could mean either. |
| Historical brands | Neeva, Euroset, Standard Oil, Mail.Ru Group, Delivery Club and YouDrive require the owner's decision on archival sources versus successor sites. Preserve existing explicit historical citations. |
| Historical media/infrastructure | Pravda, NTV, Safe City and Troika require a specific historical/official destination; do not substitute namesakes. |

Fictional/satirical labels (Waymoo, Yandex.Stinginess, Yandex.Air, CopilotHub/Skype/Copilot/Unemployed, SpaceAI/SpaceXAI) and internal/descriptive systems (My Claw, Second Brain, Agent Runtime, Agentic OS) do not receive invented product links. Parent companies may still be linked where named. Linking a parent or product does not independently verify every historical claim or model-version number in an article.

## Primary identity examples

- Reachd: https://reachd.ai/
- InspireXchange: https://www.inspirexchange.nl/
- Claude Code: https://claude.com/product/claude-code
- TAG: https://www.tag.space/
- Consent Studio: https://consent.studio/
- PHAM. Creative: https://phamcreative.nl/
- GUIDE: https://www.guide-dating.com/en
- svaha: https://svaha.ltd/
- Ū HUB: https://t.me/uhub_by
- Zeya: https://www.zeya.social/
- Zubr Capital: https://zubrcapital.com/about
- Historical JDC programme candidate: https://www.jdc.org/stories/young-leader-uses-art-to-promote-jewish-culture-in-st-petersburg/
- BTV's Mint launch: https://better-tomorrow-ventures.ghost.io/were-launching-an-accelerator/
- Situational Awareness manager: https://situationalawarenesslp.com/
- Situational Awareness essays: https://situational-awareness.ai/
