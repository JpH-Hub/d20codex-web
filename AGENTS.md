# D20 Codex Web — project rules

- Read the approved SPEC-05, `AGENTS.md` and `CONVENTIONS.md` in the [Spring API repository](https://github.com/JpH-Hub/d20codex) before implementation.
- Do not implement Angular behavior until the SPEC-05 dependencies and implementation plan are approved.
- Keep technical identifiers, API paths, tests, and comments in English. Keep commits in the format and language specified by the current `CONVENTIONS.md` in the API repository.
- Use the student's configured Git name and email as commit author. Never add AI authorship, co-authorship, or equivalent trailers.
- Work on a task branch, preserve existing files, and do not commit, merge, or push without the student's authorization.
- The Angular HTTP service calls the Spring API directly. The Spring API owns business rules, persistence, and the D&D API integration.
