# Self-improvement outputs

This directory holds **live** artifacts from the weekly self-improvement workflow and manual `gather-repo-data.js` runs.

It replaces the archived conductor track at `conductor/tracks/archive/repo-self-improvement_20260303/`.

## Files

| File                       | Purpose                                                       |
| -------------------------- | ------------------------------------------------------------- |
| `repo-data.json`           | Local and upstream PR and issue snapshot                      |
| `upstream-suggestions.md`  | Proposals replaced on each render and submitted as a draft PR |
| `upstream-decision-log.md` | Maintainer decisions and historical record                    |

Review the suggestions against the rubric in the [decision log](upstream-decision-log.md).
Record final Adopt / Reject / Defer calls there in a separate change. The next
run replaces the proposals on the weekly branch.

## Commands

```bash
node scripts/gather-repo-data.js
node scripts/render-self-improvement-issue.js
npm run check:upstream
```

Repository defaults come from `scripts/lib/repo-config.js` (local repo from `git remote`, upstream `blader/humanizer`).
