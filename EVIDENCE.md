# Evidence log — 4 December 2026

## What was checked

- Assignment read in the Composio Notion brief; it explicitly requests agent investigation and a few varied examples plus live generation. No fixed due date was present in the email or brief.
- Submission Google Form requires the original application email, one uploaded file (max 100 MB), and optional notes. It says to expect a response within five working days. Not submitted yet.
- Official Composio managed OAuth directory reviewed: managed app registration can remove a developer task; user consent remains necessary. Custom-client choice should precede registration effort.
- Official GitHub registration guide reviewed. A correction to common assumptions: current documentation lists up to ten callback URLs and expiring access tokens enabled by default. No stale one-callback or perpetual-token claim is made.
- Slack OAuth and Marketplace requirements reviewed separately. Marketplace guidelines include active usage and product eligibility conditions; an MCP-only experience may be ineligible. Registration is not equivalent to Marketplace approval.
- Google sensitive and restricted-scope guides reviewed. Scope category, audience exceptions and server-side restricted-data handling affect review. No universal wait time or assessment price is invented.
- Notion authorisation guide reviewed. Internal static-token access differs from OAuth; content grants are explicit. No claim that a token grants all workspace content.

## Verification completed

- Nine automated checks passed: unsafe URL rejection, script removal/link extraction, curated citation references, hallucinated-source rejection, malformed-step rejection, missing-evidence behaviour, origin/access/input guards, sanitised provider error, and structured cited-response acceptance.
- Browser: desktop and 390px mobile screenshots inspected. No horizontal overflow at 390px.
- Browser: guide switching, filter, and checklist persistence after reload passed.

## Not yet verified

- A real Hugging Face request, because the user's key is not configured yet. Mock tests are not live research evidence.
- The new Hugging Face path has not been live-tested. The previous demo was deployed publicly and the source repository was verified PUBLIC on GitHub.
- GitHub registration console was opened in the browser. It redirected to sign-in, so the attempt stopped at a human login handoff. No client was registered; no consent or approval was obtained.

These entries must be updated after further verification; do not interpret an implementation as evidence of a live test.

## Hugging Face migration

- Hugging Face chat-completion documentation checked for its router endpoint and HF_TOKEN authentication.
- Qwen/Qwen3-32B model card lists Apache 2.0. The Hub API returned a live DeepInfra conversational provider mapping.
- Retrieval now precedes inference, with source ID/URL checks against fetched documents. Inference is not called when retrieval finds no OAuth evidence.
- Hosted inference still requires a token and available credits; no live inference success is claimed.

- Migration verification: 12 automated checks passed and the Worker build completed. A real read-only Notion documentation run retrieved two Notion pages and two general OAuth references; a linked token endpoint returned HTTP 400 and was logged as a failed source. This verifies retrieval, not model generation or OAuth setup.
