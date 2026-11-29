# Host and CLI acceptance matrix

Record exact source/artifact/host versions and an evidence link for every row.
Start as unknown; neither a generated manifest nor a fixture test promotes a
host to installed or accepted.

| Surface | Required evidence | Current disposition |
| --- | --- | --- |
| Portable skill | Complete package outside checkout; licence, digest and runtime references resolve | Builder exists; installed transition remains to qualify |
| Claude | Existing marketplace/plugin URL, install, update, invoke, removal and rollback | Preserve current channel until native proof |
| Gemini CLI | Existing extension URL and command routing; update/rollback and permission controls | Preserve current channel until native proof |
| GitHub Copilot | Actual installed package/configuration and supported CLI-equivalent actions | Host acceptance remains open |
| Other declared hosts | Follow existing registry-distribution inventory and supported contract | Do not infer support from another host |
| Local Node scripts | Input/configuration/output parity; success, protected-content refusal and malformed-input failures | Existing tests are the reuse point; rerun on selected candidate |

For each host, expand the following groups into individual exposed actions:

| Action group | Compare GUI and CLI on the same fixture |
| --- | --- |
| Invocation and selection | Explicit input path, selected region, command routing and working directory |
| Configuration and preferences | Read/update/reset, stable serialization, secrets kept out of logs |
| Inspection and review | Findings, proposed diffs, receipts, history and export |
| Rewrite/accept/reject | Same protected spans, approvals, output and side effects |
| Undo/cancel/recovery | Cancellation state, failure diagnostics and exact prior artifact/state restoration |
| Lifecycle | Install, discover, version, update, disable, uninstall and rollback |

Use commands with literal arguments, defined stdout/stderr, nonzero failures and
noninteractive operation where the host permits it. Never bypass a permission or
approval step to manufacture GUI/CLI equivalence. If a host cannot expose an
owned action through its supported CLI/API configuration, leave that action
unqualified and retain the existing delivery surface.
