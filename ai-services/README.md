# AI services boundary

This server-only boundary contains Bhai orchestration, five database-grounded tools, Gemini provider integration, specialists, prompts, and validated configuration.

Automated tests inject mock providers and make no live Gemini calls. `GeminiAgentProvider` is instantiated only for an explicit `POST /api/bhai`; page loads and persona changes never invoke it. Live accessibility remains pending an approved manual test.

The configured models are `gemini-3.5-flash-lite` with `gemini-3.1-flash-lite` as a one-attempt fallback. Streamed SDK `error` parts are promoted to exceptions so model-unavailable failures can trigger fallback before visible text. Provider details are classified server-side and never forwarded raw to clients.
