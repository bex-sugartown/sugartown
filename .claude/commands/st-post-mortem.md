Read the file at `./docs/post-mortem-prompt.md` and follow all instructions in it exactly.

Use the **Minimal + Surgical** version by default. If I ask for more depth, escalate to the Sharper Systems Lens or Release Discipline version.

Scope to analyse: **$ARGUMENTS**. If no argument is provided, analyse the last 24 hours of git history.

---

After producing the standard post-mortem output (all 5 sections), append the following:

## ✅ Recommendations

Restate each item from **System improvements** (section 5) as a numbered action list in this format:

```
1. [Fix] — [where it lives] — Priority: must-have / nice-to-have
2. ...
```

Then follow **After the analysis: decide, file, execute, close** in `docs/post-mortem-prompt.md`: one `AskUserQuestion` popup for Now / Backlog / Skip on every recommendation, then file and execute the answers without stopping until each is `done`, `filed #N` or `declined`.
