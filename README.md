# OAuth Path

An evidence-led OAuth onboarding prototype for the Composio APM Integrations take-home. Built for a developer deciding whether an integration can be tested today and what still blocks public launch.

## Run

Requires Node.js 22+ and Python 3 for the optional hidden key prompt. No package dependencies.

```sh
npm test
python3 configure-key.py
npm run dev
```

Open http://127.0.0.1:4317. The configuration script writes an ignored, owner-readable `.env.local` containing `HF_TOKEN`, `HF_MODEL`, and `DEMO_ACCESS_CODE`. Use the access code in the Research form; never share the provider API key. Restart the server after changing configuration. Without a key, the library works and a limited documentation crawler can return a preliminary evidence packet; it is explicitly not equivalent to the AI guide generator.

```sh
npm run build
```

Build emits a dependency-free Cloudflare Worker at `dist/server/index.js`. Configure the same environment variables in the host's secret manager. The checked-in hosting project ID identifies this demo, not a credential. For another host, replace the hosting metadata. The runtime API is POST `/api/research` with `{ "query": "app name or public docs URL" }` and `X-Demo-Code`; GET `/api/library` returns the curated guides.

## Product decision

The main user problem is uncertainty about readiness, not lack of OAuth definitions. A client registered successfully, a user connected successfully, and an app approved for public distribution are different outcomes. The interface keeps these separate. Every guide starts with a next action, then separates engineering effort from provider waiting time. Estimates are labelled; absent review SLAs stay unknown.

The four examples were chosen for contrasting decisions: GitHub (app type and registration), Slack (workspace installation versus Marketplace eligibility), Google (scope and data-handling review), and Notion (internal versus multi-user OAuth and content access). The managed Composio OAuth directory is linked before recommending custom registration. There are four reviewed examples, not 100 completed guides.

## Live research

The Hugging Face route first retrieves public OAuth documents with the bounded crawler, then sends the retrieved text to `https://router.huggingface.co/v1/chat/completions`. Default model: `Qwen/Qwen3-32B:deepinfra` (Apache 2.0 model; provider availability checked on 4 December 2026). Set `HF_MODEL` to change it. A Hugging Face token with inference permission and available credit is required; open weights do not imply free hosted compute.

The model returns a structured guide. The server validates its shape and retains only source ID/URL pairs actually retrieved. If no documents can be read, it stops before making a paid model call. Source matching establishes retrieval provenance, not semantic correctness or official ownership. The UI labels the result AI-interpreted and setup not executed. The web search dependency may be blocked; supplying an official OAuth documentation URL avoids the search step. No OpenRouter token or provider-specific web plugin is used by this implementation.

The keyless fallback is a separate bounded, read-only crawler: resolve a name via search or accept a public HTTPS docs URL; check public DNS; follow a small number of relevant links; extract short evidence snippets. Missing information stays unknown. It is a degraded mode, not claimed as the full assignment's live AI flow.

## Sharing and user control

Curated guide URLs use stable hashes. Generated guides can be shared as self-contained URL-fragment snapshots and downloaded as Markdown. Shared snapshots are labelled untrusted and rendered as text. Checklist progress stays in localStorage and is not shared. No OAuth tokens or provider credentials are collected. The agent never registers an app or grants consent. Owners take over at login, permission approval, credential storage, domain verification and provider review.

## Evidence and limitations

See `EVIDENCE.md` for actual checks and observations. Library sources are linked per step, dated 4 December 2026. Provider setup, consent and approval are not claimed as executed. Direct provider-console attempts and live-AI results must be reported separately from documentation review.

The prototype is not production-ready: no durable database or shared guide edits; URL snapshots can become long; local progress is browser-specific; source text may change; AI interpretation may be wrong despite a valid citation. Public search and source retrieval may be blocked or rate-limited. The demo access code gates paid research, but the per-IP rate limit is in memory per worker instance and not a durable spend cap. Set a provider-side key budget before broad distribution. Search requests contain only the app query, not resumes, emails or private account data.

To grow to 100 apps: store versioned guides with provider, scope/audience variants, claim-to-source links and checked dates; periodically revalidate official URLs; prioritise human review for restricted scopes or conflicting evidence. Measure time to first successful test connection, blocked-step rate and guide correction rate, not just generated-guide count.

## AI assistance

This implementation and research were produced with Codex assistance. The take-home explicitly permits agent use. Findings, test results and limitations are recorded so the candidate and reviewers can inspect and discuss the decisions rather than rely on a claim of unaided work.

## Review links

- Demo: https://oauth-path-ananya-composio.candid-okapi-8723.chatgpt.site
- Source: https://github.com/Annaa74/oauth-path
