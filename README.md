# Helio Solar CRM

A React and TypeScript demo of a solar installer's workflow, from a website inquiry to scheduling a crew. The interface is in Romanian. The examples below include the labels you will see in the app.

**Workflow** · Website inquiry → CRM lead → Sent quote → Accepted quote → Installation

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. All records are fictional. Changes live in browser storage, so use sample data only.

## A three-minute walkthrough

1. Open `/` and select **Descoperă platforma** to step through the interactive preview. It keeps its own state.
2. Visit `/demo` and submit a sample request. Open `/admin/leads` to see the lead in the CRM.
3. In `/admin/offers`, accept a sent quote (**Trimisă**). Check the won lead (**Câștigat**) and its new installation under `/admin/jobs`.
4. Explore `/admin/assistant`. The assistant uses local rules and sample records. It shows its sources and asks for confirmation before applying proposed changes.

## Where to look in the code

- [Offer acceptance](src/features/offers/application.ts) updates the offer and lead together and guards against duplicate jobs. Keeping this transition pure makes retries easy to test.
- [Browser persistence](src/infrastructure/localRepository.ts) lets the website and CRM share state on one device. The demo has no production authentication or multi-user backend.
- [Assistant workflows](src/features/assistant/workflows.ts) separate suggestions from actions. No LLM service or key is required.
- [Interaction tests](src/test/flows.test.tsx) cover cross-page changes and CMS draft publishing. The [guided tours](e2e/walkthrough.spec.ts) also check that scripted edits stay isolated.

## Verify

```sh
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Playwright starts Vite on port 5189 and runs desktop and mobile layouts. Set `USE_EDGE=1` to use an installed Microsoft Edge instead. DM Sans and Manrope are bundled with their [font licenses](public/fonts).
