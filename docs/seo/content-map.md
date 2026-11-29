# Master content map: 700 questions

One architecture, one keyword map. Every question from the four briefs is mapped to a live page in:

| Batch | Questions | Map | Answered on live pages |
|---|---|---|---|
| 1 | Prices, best laptops, brands, specs, students, gaming, refurbished, buying, repairs, where to buy | [question-map.md](question-map.md) | 98 / 100 |
| 2 | Models, processors, upgrades, software, displays, professions, MacBooks, gaming GPUs, accessories, buying safely | [question-map-2.md](question-map-2.md) | 96 / 100 |
| 3 | Budgets, troubleshooting, security, Wi-Fi, specs, small business, comparisons, maintenance, ports, refurbished | [question-map-3.md](question-map-3.md) | 100 / 100 |
| 4 | Students, creative, displays, hardware compatibility, software, charging, verification, specialist software, product families, procurement | [question-map-4.md](question-map-4.md) | 100 / 100 |
| 5 | Prices and deals, performance, AI PCs and processors, graphics, storage and backups, Windows editions and resets, webcams and audio, hardware inspection, home-office setups, enterprise purchasing | [question-map-5.md](question-map-5.md) | 100 / 100 |
| 6 | Value and cost of ownership, processors and memory, AI laptops, professional software, displays and accessibility, batteries and power, security, refurbished grades, workplace IT, brands | [question-map-6.md](question-map-6.md) | 100 / 100 |
| 7 | Linux, networking, BIOS and firmware, SSD technology, cooling, docks and monitors, data protection, professions, repairs, enterprise IT | [question-map-7.md](question-map-7.md) | 100 / 100 |

**694 of 700 answered.** The 6 not published: ASUS and Acer (not stocked), and Kenyan prices of parts the shop doesn't sell (RAM, SSD, battery, charger). Repairs and new/refurbished/ex-UK stock were confirmed by the owner on 27 Nov 2026.

## Architecture

- **Pillars:** /learn/laptop-buying-guide-kenya (buying), /student-laptops-kenya (students, flagship), /best/business-laptops-kenya and /learn/laptops-for-small-business-kenya (business), /learn/laptop-terms-explained (glossary), /guides (hub of all guides).
- **Commercial lists** (/best/, /laptops/, /compare/, /series/): generated from live stock, release-gated, overlap-checked (pseo.js).
- **Articles** (/learn/): articles.js; numbers from live stock; FAQ and section additions without a deploy via additions.json.
- **One page per intent:** a new question with an existing page's intent becomes a FAQ or section there (see the "Decision" column in each map).

## Tools

- `scripts/live-site/onpage-check.mjs`: on-page checklist for every guide.
- `scripts/live-site/gsc-page-gaps.mjs`, `gsc-opportunities.mjs`, `guide-templates.mjs`, `prune-guides.mjs`: Search Console loop.
- `scripts/live-site/page-additions.mjs`: publish additions.json.
