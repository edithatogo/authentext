import fs from 'fs';
import path from 'path';
import { ensureSelfImprovementDir, getLocalFullName, PATHS, REPO_ROOT } from './lib/repo-config.js';
import { triageUpstreamItem } from './lib/upstream-triage.js';

const GITHUB_API = 'https://api.github.com';

function getGitHubHeaders() {
  return {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'humanizer-self-improvement-renderer',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `token ${process.env.GITHUB_TOKEN}` } : {}),
  };
}

async function fetchGitHubPullRequests(repoName, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const response = await fetch(
        `${GITHUB_API}/repos/${repoName}/pulls?state=open&per_page=100`,
        {
          headers: getGitHubHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub API returned ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (attempt === retries - 1) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }

  return [];
}

function dedupePullRequests(items) {
  return Array.from(new Map(items.map((item) => [item.number, item])).values());
}

function isDependencyBotAuthor(author) {
  return [
    'dependabot',
    'dependabot[bot]',
    'app/dependabot',
    'renovate[bot]',
    'renovate-bot',
  ].includes(author || '');
}

function normalizePullRequest(pr) {
  return {
    number: pr.number,
    title: pr.title,
    state: pr.state,
    draft: Boolean(pr.draft),
    author: pr.author || pr.user?.login || 'unknown',
    updated_at: pr.updated_at || null,
    is_dependency_bot:
      typeof pr.is_dependency_bot === 'boolean'
        ? pr.is_dependency_bot
        : isDependencyBotAuthor(pr.user?.login),
  };
}

function getOpenPullRequests(prs) {
  return dedupePullRequests(prs.map(normalizePullRequest))
    .filter((pr) => pr.state === 'open')
    .sort((left, right) => new Date(right.updated_at || 0) - new Date(left.updated_at || 0));
}

function getActionableDependencyPullRequests(prs) {
  return getOpenPullRequests(prs).filter((pr) => pr.is_dependency_bot);
}

async function resolveLocalPullRequests(repoName, fallbackPrs) {
  try {
    return getOpenPullRequests(await fetchGitHubPullRequests(repoName));
  } catch (error) {
    console.warn(`Falling back to snapshot data for ${repoName}: ${error.message}`);
    return getOpenPullRequests(fallbackPrs);
  }
}

function summarizeTopTitles(items, limit = 5) {
  if (items.length === 0) {
    return '- None';
  }

  return items
    .slice(0, limit)
    .map((item) => `- #${item.number} ${item.title}`)
    .join('\n');
}

function formatBlobUrl(repoName, branchName, filePath) {
  const relative = path.relative(REPO_ROOT, filePath).replaceAll(path.sep, '/');
  return `https://github.com/${repoName}/blob/${branchName}/${relative}`;
}

function formatDecisionItems(items) {
  if (items.length === 0) {
    return '- None';
  }

  return items
    .map(
      (item) =>
        `- ${item.scope} #${item.number}: ${item.title}\n  Decision: ${item.decision.toUpperCase()}\n  Why: ${item.reason}`
    )
    .join('\n');
}

const LOCAL_DECISION_RULES = [
  {
    keywords: ['@changesets/cli'],
    decision: 'reject',
    reason:
      'Changesets is no longer part of the repo release model. This skill-source repo ships artifacts through GitHub, not package releases.',
  },
  {
    keywords: ['actions/upload-artifact', 'create-issue-from-file'],
    decision: 'adopt',
    reason:
      'Workflow dependency updates match the current automation direction and should be merged after the scheduled job passes.',
  },
  {
    keywords: ['@types/node', 'lint-staged', 'eslint'],
    decision: 'adopt',
    reason:
      'Maintainer-tooling updates fit the repo contract and should be taken when the local lint, validate, and test gates remain green.',
  },
];

function classifyLocalDecision(pr) {
  const lowerTitle = pr.title.toLowerCase();
  const matchedRule = LOCAL_DECISION_RULES.find((rule) =>
    rule.keywords.some((keyword) => lowerTitle.includes(keyword))
  );

  if (!matchedRule) {
    return {
      scope: 'local',
      number: pr.number,
      title: pr.title,
      decision: 'defer',
      reason: 'No repo-specific automation rule exists for this PR yet. Review manually.',
    };
  }

  return {
    scope: 'local',
    number: pr.number,
    title: pr.title,
    decision: matchedRule.decision,
    reason: matchedRule.reason,
  };
}

function buildLocalDecisions(localPrs) {
  return localPrs.slice(0, 10).map((pr) => classifyLocalDecision(pr));
}

function buildUpstreamDecisions(upstreamPrs) {
  return upstreamPrs.slice(0, 8).map((pr) => {
    const triage = triageUpstreamItem(pr, 'pr');
    return {
      scope: 'upstream',
      number: triage.number,
      title: triage.title,
      decision: triage.decision,
      reason: triage.reason,
    };
  });
}

const MAINTAINER_RUBRIC = `- Evidence quality: prefer changes grounded in reproducible examples or clear user pain, not vibes.
- Pattern overlap: avoid adding new rules that duplicate existing Humanizer patterns without meaningfully improving coverage.
- False-positive risk: reject changes that are likely to flatten legitimate human style or technical writing.
- Distribution impact: prefer improvements that do not increase sync complexity or runtime dependencies across the Agent Skills package and MCP surface.`;

async function main() {
  const inputPath = process.argv[2] || PATHS.repoDataJson;
  const outputPath = process.argv[3] || PATHS.generatedIssue;
  const decisionsPath = PATHS.generatedDecisions;
  const prBodyPath = PATHS.generatedPrBody;

  const raw = fs.readFileSync(inputPath, 'utf8');
  const data = JSON.parse(raw);

  const local = data.local_repository;
  const upstream = data.upstream_repository;
  const localSecurityPolicy = local.security?.has_security_policy ?? false;
  const upstreamSecurityPolicy = upstream.security?.has_security_policy ?? false;
  const localPullRequests = await resolveLocalPullRequests(local.name, local.pull_requests.raw);
  const localCandidates = getActionableDependencyPullRequests(localPullRequests);
  const localDecisions = buildLocalDecisions(localCandidates);
  const upstreamDecisions = buildUpstreamDecisions(upstream.pull_requests.raw);
  const localBacklogAction =
    localCandidates.length > 0
      ? 'Review and merge the current automated dependency backlog if validation passes.'
      : 'No local automated dependency backlog is open this cycle; keep Renovate policy and required checks unchanged.';
  const decisionRecordBranch = 'automation/self-improvement-decision-record';
  const repository = getLocalFullName();

  const body = `# Weekly Self-Improvement Report

Generated from \`scripts/gather-repo-data.js\` on ${data.gathered_at}.

## Local Repository

- Repository: \`${local.name}\`
- Open PRs: ${localPullRequests.length}
- Automated dependency PRs: ${localCandidates.length}
- Human-authored PRs: ${localPullRequests.filter((pr) => !pr.is_dependency_bot).length}
- Open issues: ${local.issues.analysis.total}
- Security policy detected by GitHub: ${localSecurityPolicy ? 'Yes' : 'No'}

### Top Local PRs

${summarizeTopTitles(localPullRequests)}

## Upstream Repository

- Repository: \`${upstream.name}\`
- Open PRs: ${upstream.pull_requests.analysis.total}
- Open issues: ${upstream.issues.analysis.total}
- Security policy detected by GitHub: ${upstreamSecurityPolicy ? 'Yes' : 'No'}

### Top Upstream PRs

${summarizeTopTitles(upstream.pull_requests.raw)}

## Decision Rubric

${MAINTAINER_RUBRIC}

## Local Decision Support

${formatDecisionItems(localDecisions)}

## Upstream Decision Support

${formatDecisionItems(upstreamDecisions)}

## Recommended Actions

1. ${localBacklogAction}
2. Convert the automated Adopt / Reject / Defer suggestions above into explicit maintainer decisions in \`conductor/self-improvement/upstream-decision-log.md\`.
3. Keep the repo skill-focused: validate \`npm run sync\`, \`npm run validate\`, and \`npm test\` before merging skill changes.
4. Run \`npm run check:upstream\` when reviewing upstream PRs and issues against the local catalog.
`;

  const decisionsBody = `# Weekly self-improvement suggestions

Generated from \`scripts/gather-repo-data.js\` on ${data.gathered_at}.

These suggestions are for review. Record final decisions in [the maintainer log](upstream-decision-log.md).

## Local suggestions

${formatDecisionItems(localDecisions)}

## Upstream suggestions

${formatDecisionItems(upstreamDecisions)}
`;

  const prBody = `## Weekly self-improvement review

- [ ] Review the [current suggestions](${formatBlobUrl(repository, decisionRecordBranch, decisionsPath)}) against the maintainer rubric.
- [ ] Check local dependencies against repository policy and assess upstream changes for overlap and false positives.
- [ ] Record final Adopt / Reject / Defer calls in the [maintainer log](${formatBlobUrl(repository, decisionRecordBranch, PATHS.upstreamDecisionLog)}) in a separate change.

The weekly job replaces the suggestions on this branch. Keep final decisions out of this draft.
The issue body and repository snapshot are attached to the workflow run.
`;

  ensureSelfImprovementDir();
  fs.mkdirSync(path.dirname(prBodyPath), { recursive: true });
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, body, 'utf8');
  fs.writeFileSync(decisionsPath, decisionsBody, 'utf8');
  fs.writeFileSync(prBodyPath, prBody, 'utf8');
  console.log(`Wrote self-improvement issue body to ${outputPath}`);
  console.log(`Wrote self-improvement suggestions to ${decisionsPath}`);
  console.log(`Wrote self-improvement PR body to ${prBodyPath}`);
}

main().catch((error) => {
  console.error('Failed to render self-improvement outputs.');
  console.error(`Input: ${process.argv[2] || PATHS.repoDataJson}`);
  console.error(error);
  process.exit(1);
});
