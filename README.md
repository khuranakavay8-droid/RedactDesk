# RedactDesk

A small local review desk for removing sensitive-looking text from a fictional support note before sharing a copy. Original prototype prepared for AlphaFire's The Forge Round 1. OpenAI assisted with concept, implementation, documentation and tests. Final submission, real-user evaluation, and production security guarantees are not claimed.

## Quickstart
Run `python3 -m http.server 8819 --bind 127.0.0.1` in this folder and open http://127.0.0.1:8819/ . The built-in sample is fictional. Keep or remove candidates, select a range to redact manually, and review the resulting copy. No data is sent to any server by the application. The initial load serves only local static files; there is no app backend, telemetry, storage, third-party dependency, or remote data source.

## Checks
Run `node --test redact.test.mjs`. Six checks cover the sample, repeated matches, overlapping spans, ordinary text, literal markup, and manual ranges. These are synthetic checks of behavior, not proof of real-world coverage. Automatic suggestions only cover conventional email addresses and labeled fictional demo tokens. Names, actual credentials, unusual identifiers, and contextual details require human review.
