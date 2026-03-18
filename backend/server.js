// ============================================================
// DevOps Metrics Dashboard — Backend API Server
// ============================================================
const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const {
  generateOverview,
  generatePipelines,
  generateDeployments,
  generateInfrastructure,
  generateIncidents,
  generateGitAnalytics
} = require('./data/generators');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend build (production)
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// ---- In-Memory User Data Store ----
let userPipelines = [];
let userDeployments = [];
let userIncidents = [];

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

// ---- API Routes ----

app.get('/api/overview', (req, res) => {
  res.json(generateOverview());
});

// Pipelines: merge user + mock
app.get('/api/pipelines', (req, res) => {
  const mock = generatePipelines(15);
  res.json([...userPipelines, ...mock]);
});

// POST: add a user pipeline
app.post('/api/pipelines', (req, res) => {
  const { service, branch, triggeredBy, status } = req.body;
  if (!service || !status) {
    return res.status(400).json({ error: 'service and status are required' });
  }
  const pipeline = {
    id: `PL-${generateId()}`,
    service,
    branch: branch || 'main',
    commit: generateId() + generateId(),
    triggeredBy: triggeredBy || 'Manual User',
    triggeredAt: new Date().toISOString(),
    status,
    duration: status !== 'Running' ? Math.floor(Math.random() * 600 + 60) + 's' : null,
    stages: [
      { name: 'Source', status: 'Passed', duration: '5s' },
      { name: 'Build', status: 'Passed', duration: '30s' },
      { name: 'Unit Tests', status: 'Passed', duration: '45s' },
      { name: 'Integration Tests', status: 'Passed', duration: '60s' },
      { name: 'Security Scan', status: 'Passed', duration: '20s' },
      { name: 'Deploy', status: status === 'Failed' ? 'Failed' : 'Passed', duration: '15s' },
    ],
    _userEntry: true,
  };
  userPipelines.unshift(pipeline);
  res.status(201).json(pipeline);
});

// Deployments: merge user + mock
app.get('/api/deployments', (req, res) => {
  const mock = generateDeployments(20);
  mock.deployments = [...userDeployments, ...mock.deployments];
  res.json(mock);
});

// POST: add a user deployment
app.post('/api/deployments', (req, res) => {
  const { service, version, environment, status, deployedBy } = req.body;
  if (!service || !environment || !status) {
    return res.status(400).json({ error: 'service, environment, and status are required' });
  }
  const deployment = {
    id: `DEP-${generateId()}`,
    service,
    version: version || 'v1.0.0',
    environment,
    status,
    deployedBy: deployedBy || 'Manual User',
    deployedAt: new Date().toISOString(),
    duration: Math.floor(Math.random() * 300 + 30) + 's',
    commit: generateId() + generateId(),
    _userEntry: true,
  };
  userDeployments.unshift(deployment);
  res.status(201).json(deployment);
});

// Incidents: merge user + mock
app.get('/api/incidents', (req, res) => {
  const mock = generateIncidents(15);
  mock.incidents = [...userIncidents, ...mock.incidents];
  res.json(mock);
});

// POST: add a user incident
app.post('/api/incidents', (req, res) => {
  const { title, severity, service, assignee, status } = req.body;
  if (!title || !severity || !service) {
    return res.status(400).json({ error: 'title, severity, and service are required' });
  }
  const incident = {
    id: `INC-${generateId()}`,
    title,
    severity,
    status: status || 'Open',
    service,
    assignee: assignee || 'Unassigned',
    createdAt: new Date().toISOString(),
    resolvedAt: status === 'Resolved' ? new Date().toISOString() : null,
    mttr: status === 'Resolved' ? Math.floor(Math.random() * 300 + 15) + ' min' : null,
    _userEntry: true,
  };
  userIncidents.unshift(incident);
  res.status(201).json(incident);
});

app.get('/api/infrastructure', (req, res) => {
  res.json(generateInfrastructure());
});

app.get('/api/git-analytics', (req, res) => {
  res.json(generateGitAnalytics());
});

// Get user data counts
app.get('/api/user-data', (req, res) => {
  res.json({
    pipelines: userPipelines,
    deployments: userDeployments,
    incidents: userIncidents,
  });
});

// Clear all user data
app.delete('/api/user-data', (req, res) => {
  userPipelines = [];
  userDeployments = [];
  userIncidents = [];
  res.json({ message: 'All user data cleared' });
});

// ---- GitHub API Proxy ----
const ghApi = axios.create({
  baseURL: 'https://api.github.com',
  headers: { Accept: 'application/vnd.github.v3+json' },
  timeout: 10000,
});

app.get('/api/github/:owner/:repo', async (req, res) => {
  const { owner, repo } = req.params;
  try {
    const [repoRes, commitsRes, prsRes, issuesRes, contribRes, langsRes, workflowsRes] = await Promise.allSettled([
      ghApi.get(`/repos/${owner}/${repo}`),
      ghApi.get(`/repos/${owner}/${repo}/commits?per_page=15`),
      ghApi.get(`/repos/${owner}/${repo}/pulls?state=all&per_page=20`),
      ghApi.get(`/repos/${owner}/${repo}/issues?state=all&per_page=20`),
      ghApi.get(`/repos/${owner}/${repo}/contributors?per_page=10`),
      ghApi.get(`/repos/${owner}/${repo}/languages`),
      ghApi.get(`/repos/${owner}/${repo}/actions/runs?per_page=10`),
    ]);

    const safe = (r) => r.status === 'fulfilled' ? r.value.data : null;

    const repoData = safe(repoRes);
    if (!repoData) {
      return res.status(404).json({ error: `Repository ${owner}/${repo} not found` });
    }

    const commits = safe(commitsRes) || [];
    const prs = safe(prsRes) || [];
    const issues = (safe(issuesRes) || []).filter(i => !i.pull_request);
    const contributors = safe(contribRes) || [];
    const languages = safe(langsRes) || {};
    const workflows = safe(workflowsRes);

    res.json({
      repo: {
        name: repoData.full_name,
        description: repoData.description,
        stars: repoData.stargazers_count,
        forks: repoData.forks_count,
        watchers: repoData.watchers_count,
        openIssues: repoData.open_issues_count,
        language: repoData.language,
        createdAt: repoData.created_at,
        updatedAt: repoData.updated_at,
        url: repoData.html_url,
        defaultBranch: repoData.default_branch,
        size: repoData.size,
        topics: repoData.topics || [],
      },
      commits: commits.map(c => ({
        sha: c.sha.substring(0, 7),
        message: c.commit.message.split('\n')[0],
        author: c.commit.author.name,
        date: c.commit.author.date,
        avatar: c.author?.avatar_url || null,
      })),
      pullRequests: {
        total: prs.length,
        open: prs.filter(p => p.state === 'open').length,
        closed: prs.filter(p => p.state === 'closed' && !p.merged_at).length,
        merged: prs.filter(p => p.merged_at).length,
        recent: prs.slice(0, 10).map(p => ({
          number: p.number,
          title: p.title,
          state: p.merged_at ? 'Merged' : p.state === 'open' ? 'Open' : 'Closed',
          author: p.user.login,
          createdAt: p.created_at,
        })),
      },
      issues: {
        total: issues.length,
        open: issues.filter(i => i.state === 'open').length,
        closed: issues.filter(i => i.state === 'closed').length,
        recent: issues.slice(0, 10).map(i => ({
          number: i.number,
          title: i.title,
          state: i.state,
          labels: i.labels.map(l => l.name),
          createdAt: i.created_at,
        })),
      },
      contributors: contributors.map(c => ({
        login: c.login,
        contributions: c.contributions,
        avatar: c.avatar_url,
      })),
      languages,
      workflows: workflows?.workflow_runs?.map(w => ({
        id: w.id,
        name: w.name,
        status: w.conclusion || w.status,
        branch: w.head_branch,
        triggeredBy: w.actor.login,
        createdAt: w.created_at,
      })) || [],
    });
  } catch (err) {
    const status = err.response?.status || 500;
    const message = status === 403 ? 'GitHub API rate limit exceeded. Try again in a few minutes.' : `Failed to fetch repository: ${err.message}`;
    res.status(status).json({ error: message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// SPA fallback (serve index.html for all other routes in production)
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, '..', 'frontend', 'dist', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ error: 'Not found' });
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════╗
  ║   DevOps Metrics Dashboard — API Server          ║
  ║   Running on http://localhost:${PORT}               ║
  ╚══════════════════════════════════════════════════╝
  `);
});
