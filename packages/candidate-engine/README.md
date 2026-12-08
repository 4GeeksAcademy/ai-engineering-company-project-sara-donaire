# @repo/candidate-engine — Nexova

Milestone 2 (Programming Fundamentals). TypeScript logic for Nexova's candidate scoring and vacancy matching engine, following `nexova-BRIEFING` for this milestone. Pure programming: no AI, no UI.

## Commands

Run them from this folder (`packages/candidate-engine`):

```bash
npm install
npm run typecheck   # tsc --noEmit, must finish with no errors
npm test            # automated tests for every function (node:test)
npm run demo        # runs every function with the briefing sample data
```

## Structure

```
src/
├── types/models.ts          # Candidate, Vacancy, SelectionProcess and their union types + helpers
├── utils/collections.ts     # filters and sorting (never mutate the input)
├── utils/search.ts          # linear search (id, email) and binary search (salary)
├── utils/transformations.ts # scoring, ranking, grouping and reports
├── utils/validations.ts     # business rules for Candidate and Vacancy
├── data/sampleData.ts       # sample data from the briefing
├── demo.ts                  # console demo
└── tests.ts                 # automated tests
```

## Scoring (0-100)

| Block | Points |
|---|---|
| Skills | 40 if all required skills, 20 if at least 50%, +10 per preferred skill (max +20). Block capped at 40 |
| Experience | 20 inside the range, 10 if 1-2 years outside, 0 otherwise |
| Seniority | 15 exact match, 7 one level above or below, 0 otherwise |
| English | 15 if the candidate meets or exceeds the required level |
| Salary | 10 if the expected salary fits the budget, 5 if up to 20% above the max, 0 otherwise |

Results with the briefing sample data for "Senior Full-Stack Developer": Carolina Silva 100, María González 92, Juan Pérez 20.

## Decisions where the briefing leaves room

- **Skills block cap:** required (40) + preferred (20) could add up to 60, but the briefing says the block is worth 40 max and the total is 0-100, so the block is capped at 40.
- **Salary below the minimum:** a candidate asking less than `salaryRangeMin` fits the budget, so it gets the 10 points.
- **Skill matching** is case-insensitive and ignores surrounding spaces everywhere (filters, scoring, top skills).
- **`findTopSkills`:** a skill counts once per candidate; ties are ordered alphabetically.
- **Empty inputs:** filters and rankings return `[]`, searches return `null` or `-1`, average salary and fill rate return `0`.
