---
name: st-handback
description: Finish a cloud run locally: review the cloud branch with the cloud-handback-reviewer agent, merge it, run the checks the diff needs, close out, close the issue, and triage the run's procedure notes. Use when Bex says "hand back {n}", "{n} is ready", "/st-handback {n}", or when /st-morning lists an issue labelled handback-ready.
---

Base directory for this skill: ./.claude/skills/st-handback

Read `docs/workflows/cloud-execution.md` §Hand-back and follow its steps, starting with the `cloud-handback-reviewer` review. Merge to `main` goes through a pull request (CLAUDE.md §Mid-epic commit checkpoints, #376).
