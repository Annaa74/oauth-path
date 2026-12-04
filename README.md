# OAuth Path

An evidence-led OAuth onboarding prototype for the Composio APM Integrations take-home. Built for a developer deciding whether an integration can be tested today and what still blocks public launch.

## Run

Requires Node.js 22+ and Python 3 for the optional hidden key prompt. No package dependencies.

```sh
npm test
python3 configure-key.py
npm run dev
```

Open http://127.0.0.1:4317. The configuration script writes an ignored, owner-readable `.env.local` containing `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, and `DEMO_ACCESS_CODE`. Use the access code in the Research form; never share the provider API key. Restart the server after changing configuration. Without a key, the library works and a limited documentation crawler can return a preliminary evidence packet; it is explicitly not equivalent to the AI guide generator.

```sh
npm run build
```

Build emits a dependency-free Cloudflare Worker at `dist/server/index.js`. Configure the same environment variables in the host's secret manager. The checked-in hosting project ID identifies this demo, not a credential. For another host, replace the hosting metadata. The runtime API is POST `/api/research` with `{ "query": "app name or public docs URL" }` and `X-Demo-Code`; GET `/api/library` returns the curated guides.

## Product decision

The main user problem is uncertainty about readiness, not lack of OAuth definitions. A client registered successfully, a user connected successfully, and an app approved for public distribution are different outcomes. The interface keeps these separate. Every guide starts with a next action, then separates engineering effort from provider waiting time. Estimates are labelled; absent review SLAs stay unknown.

The four examples were chosen for contrasting decisions: GitHub (app type and registration), Slack (workspace installation versus Marketplace eligibility), Google (scope and data-handling review), and Notion (internal versus multi-user OAuth and content access). The managed Composio OAuth directory is linked before recommending custom registration. There are four reviewed examples, not 100 completed guides.

## Live research

The OpenRouter route searches the live web with Exa (up to five results), asks a configurable model for a structured guide, validates its shape, and matches retained source URLs to provider-returned citation annotations. Steps referencing rejected source IDs are removed. If no traceable source remains, the request fails visibly rather than showing an invented guide. This check establishes citation provenance, not semantic correctness. The UI labels the result AI-researched and setup not executed.

The keyless fallback is a separate bounded, read-only crawler: resolve a name via search or accept a public HTTPS docs URL; check public DNS; follow a small number of relevant links; extract short evidence snippets. Missing information stays unknown. It is a degraded mode, not claimed as the full assignment's live AI flow.

## Sharing and user control

Curated guide URLs use stable hashes. Generated guides can be shared as self-contained URL-fragment snapshots and downloaded as Markdown. Shared snapshots are labelled untrusted and rendered as text. Checklist progress stays in localStorage and is not shared. No OAuth tokens or provider credentials are collected. The agent never registers an app or grants consent. Owners take over at login, permission approval, credential storage, domain verification and provider review.

## Evidence and limitations

See `EVIDENCE.md` for actual checks and observations. Library sources are linked per step, dated 4 December 2026. Provider setup, consent and approval are not claimed as executed. Direct provider-console attempts and live-AI results must be reported separately from documentation review.

The prototype is not production-ready: no durable database or shared guide edits; URL snapshots can become long; local progress is browser-specific; source text may change; AI interpretation may be wrong despite a valid citation. Free search and source retrieval may be blocked or rate-limited. The demo access code gates paid research, but the per-IP rate limit is in memory per worker instance and not a durable spend cap. Set a provider-side key budget before broad distribution. Search requests contain only the app query, not resumes, emails or private account data.

To grow to 100 apps: store versioned guides with provider, scope/audience variants, claim-to-source links and checked dates; periodically revalidate official URLs; prioritise human review for restricted scopes or conflicting evidence. Measure time to first successful test connection, blocked-step rate and guide correction rate, not just generated-guide count.

## AI assistance

This implementation and research were produced with Codex assistance. The take-home explicitly permits agent use. Findings, test results and limitations are recorded so the candidate and reviewers can inspect and discuss the decisions rather than rely on a claim of unaided work.
