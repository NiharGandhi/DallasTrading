# Catalogue search and chat

The browser refreshes public products and categories on search open. Chat reuses
that data for up to one minute. A product needs a category and slug, and must
be public. Routine chat replies use the CMS or links to Dallas Trading pages.

## Optional ranking and intent classification

Configure the backend environment in the project root. Keep GEMINI_API_KEY
server-side. Never give secrets a REACT_APP_ prefix. Check that previously
exposed credentials have been revoked in the provider account before rollout.
Use a dedicated restricted key. The website needs REACT_APP_API_URL pointing
to the backend origin, or a same-origin proxy for /api/gemini.

- GEMINI_MODEL defaults to gemini-3.1-flash-lite.
- CATALOGUE_CMS_URL should be https://cms.dallastrading.net on production.
- GEMINI_DAILY_LIMIT defaults to 100 attempted calls per Node process. Set
  it to 0 to disable Gemini. Restarting resets counters. Use provider quotas
  for a shared limit across restarts and multiple workers.

POST /api/gemini accepts exactly one field. Both modes share the same daily
budget, IP limiter and one-hour cache. The browser requests at most one mode per turn.

For unresolved questions, question contains at most 160 characters of normalized
visitor text. The server validates it again before sending it to Gemini. Digits,
email addresses, URLs, common prompt overrides and some personal details are
filtered. Free text may still contain personal information. Registration data
and prior turns are excluded. The cache key uses a digest of the question.
Only a label from src/services/chatIntents.js can be returned. Unknown labels
and provider errors fall back to the local scope message.

For ranking, query contains 3–96 lowercase ASCII keyword
characters. Old prompt requests return 400. The backend checks terms against
public catalogue data and supported uses, and sends up to four choices.
It accepts one numeric selection and returns a CMS slug or null. Results
are cached for one hour. Failed provider requests pause ranking for one minute.
The HTTP rate limit is eight requests per minute per observed IP. Behind a
proxy, users may share a limit. Local search and replies continue to work.

## Verification

Run node --test server/*.test.js and CI=true npm test -- --watch=false --runInBand geminiService.test.js.
Restart dallas-backend with the updated environment and rebuild the frontend.
Refresh open browser tabs after rollout. In browser network tools check that a
direct product lookup sends no ranking request. An ambiguous query such as
“outdoor cable” may send keywords if multiple products qualify. A null response
means local ordering is retained. Chat never confirms stock, price or suitability.
