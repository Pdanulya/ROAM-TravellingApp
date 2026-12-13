# AI usage

OpenAI Codex helped interpret the index digits, plan the architecture, implement the React Native screens, set up storage and validation, write Jest tests and draft the documentation.

## Correction during development

The initial plan used REST Countries. Its test request timed out in this environment. Codex switched to the World Bank country endpoint after testing a list request and the individual Sri Lanka request. The first list included regional and economic aggregates. The parser filters those rows using the region ID and a regression test checks that World is excluded.

## Student review before submission

The correction above was made during the AI-assisted session. Add a change you personally made after reviewing the code, the reason for it and how you verified it. Do not claim the automated change as your own.
