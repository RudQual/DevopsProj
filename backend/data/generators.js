// ============================================================
// Mock Data Generators for DevOps Metrics Dashboard
// Generates realistic, time-series and tabular data
// ============================================================

const ENVIRONMENTS = ['Production', 'Staging', 'Development', 'QA'];
const SERVICES = ['api-gateway', 'auth-service', 'user-service', 'payment-service', 'notification-service', 'analytics-engine', 'search-service', 'cdn-worker'];
const BRANCHES = ['main', 'develop', 'feature/auth-v2', 'feature/dashboard-ui', 'hotfix/login-bug', 'release/v2.1.0'];
const DEVELOPERS = ['Alice Chen', 'Bob Kumar', 'Carol Smith', 'David Lee', 'Eva Martinez', 'Frank Zhou', 'Grace Kim', 'Hassan Ali'];
const INCIDENT_TYPES = ['High CPU Usage', 'Memory Leak', 'Database Timeout', 'SSL Certificate Expiry', 'Disk Space Low', 'API Rate Limit', 'Container Crash Loop', 'Network Latency Spike'];
const SEVERITY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];
const PIPELINE_STAGES = ['Source', 'Build', 'Unit Tests', 'Integration Tests', 'Security Scan', 'Deploy'];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 1) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

function generateTimeSeries(days = 30, minVal = 0, maxVal = 100) {
  const data = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split('T')[0],
      value: randomInt(minVal, maxVal)
    });
  }
  return data;
}

// ---- Overview / DORA Metrics ----
function generateOverview() {
  const deploymentFrequency = generateTimeSeries(30, 2, 12);
  const totalDeploys = deploymentFrequency.reduce((s, d) => s + d.value, 0);

  return {
    dora: {
      deploymentFrequency: {
        value: randomFloat(3.5, 8.2, 1),
        unit: 'deploys/day',
        trend: randomFloat(-5, 15, 1),
        series: deploymentFrequency
      },
      leadTime: {
        value: randomFloat(1.2, 4.8, 1),
        unit: 'hours',
        trend: randomFloat(-20, 5, 1),
        series: generateTimeSeries(30, 1, 8)
      },
      mttr: {
        value: randomFloat(0.5, 3.0, 1),
        unit: 'hours',
        trend: randomFloat(-30, 10, 1),
        series: generateTimeSeries(30, 0, 5)
      },
      changeFailureRate: {
        value: randomFloat(2.0, 12.0, 1),
        unit: '%',
        trend: randomFloat(-10, 5, 1),
        series: generateTimeSeries(30, 1, 18)
      }
    },
    summary: {
      totalDeployments: totalDeploys,
      activePipelines: randomInt(8, 18),
      openIncidents: randomInt(1, 7),
      uptimePercent: randomFloat(99.5, 99.99, 2),
      totalServices: SERVICES.length,
      containersRunning: randomInt(20, 45)
    },
    pipelineSuccess: {
      passed: randomInt(70, 90),
      failed: randomInt(5, 15),
      cancelled: randomInt(2, 8)
    }
  };
}

// ---- CI/CD Pipelines ----
function generatePipelines(count = 15) {
  const pipelines = [];
  for (let i = 0; i < count; i++) {
    const status = randomItem(['Success', 'Success', 'Success', 'Failed', 'Running', 'Cancelled']);
    const stages = PIPELINE_STAGES.map((name, idx) => {
      if (status === 'Running' && idx === randomInt(2, 4)) {
        return { name, status: 'Running', duration: null };
      }
      if (status === 'Failed' && idx === randomInt(2, 5)) {
        return { name, status: 'Failed', duration: randomInt(5, 60) + 's' };
      }
      if (status === 'Cancelled' && idx >= randomInt(1, 3)) {
        return { name, status: 'Skipped', duration: null };
      }
      return { name, status: 'Passed', duration: randomInt(5, 120) + 's' };
    });

    const triggeredMinutesAgo = randomInt(5, 1440 * 7);
    const triggeredAt = new Date(Date.now() - triggeredMinutesAgo * 60000);

    pipelines.push({
      id: `PL-${generateId()}`,
      service: randomItem(SERVICES),
      branch: randomItem(BRANCHES),
      commit: generateId() + generateId(),
      triggeredBy: randomItem(DEVELOPERS),
      triggeredAt: triggeredAt.toISOString(),
      status,
      duration: status !== 'Running' ? randomInt(60, 900) + 's' : null,
      stages
    });
  }
  return pipelines.sort((a, b) => new Date(b.triggeredAt) - new Date(a.triggeredAt));
}

// ---- Deployments ----
function generateDeployments(count = 20) {
  const deployments = [];
  for (let i = 0; i < count; i++) {
    const status = randomItem(['Success', 'Success', 'Success', 'Success', 'Rolled Back', 'Failed', 'In Progress']);
    const deployedMinutesAgo = randomInt(10, 1440 * 30);
    const deployedAt = new Date(Date.now() - deployedMinutesAgo * 60000);

    deployments.push({
      id: `DEP-${generateId()}`,
      service: randomItem(SERVICES),
      version: `v${randomInt(1, 3)}.${randomInt(0, 12)}.${randomInt(0, 50)}`,
      environment: randomItem(ENVIRONMENTS),
      status,
      deployedBy: randomItem(DEVELOPERS),
      deployedAt: deployedAt.toISOString(),
      duration: randomInt(30, 600) + 's',
      commit: generateId() + generateId()
    });
  }

  return {
    deployments: deployments.sort((a, b) => new Date(b.deployedAt) - new Date(a.deployedAt)),
    frequencyByEnv: ENVIRONMENTS.map(env => ({
      environment: env,
      series: generateTimeSeries(14, env === 'Production' ? 1 : 2, env === 'Production' ? 5 : 10)
    }))
  };
}

// ---- Infrastructure ----
function generateInfrastructure() {
  const containers = SERVICES.map(service => ({
    name: service,
    status: randomItem(['Running', 'Running', 'Running', 'Running', 'Restarting', 'Stopped']),
    cpu: randomFloat(1, 85, 1),
    memory: randomFloat(50, 900, 0),
    memoryLimit: 1024,
    restarts: randomInt(0, 12),
    uptime: `${randomInt(0, 30)}d ${randomInt(0, 23)}h`,
    image: `registry.devops.local/${service}:${randomInt(1,3)}.${randomInt(0,20)}.${randomInt(0,99)}`
  }));

  return {
    cluster: {
      cpu: { used: randomFloat(30, 75, 1), total: 100, unit: '%', series: generateTimeSeries(24, 25, 80) },
      memory: { used: randomFloat(12, 28, 1), total: 32, unit: 'GB', series: generateTimeSeries(24, 10, 30) },
      disk: { used: randomFloat(120, 380, 0), total: 500, unit: 'GB', series: generateTimeSeries(24, 100, 400) },
      network: { inbound: randomFloat(50, 200, 0), outbound: randomFloat(80, 350, 0), unit: 'MB/s', series: generateTimeSeries(24, 30, 400) }
    },
    containers,
    nodes: randomInt(3, 6),
    pods: randomInt(20, 50),
    namespaces: randomInt(3, 8)
  };
}

// ---- Incidents ----
function generateIncidents(count = 15) {
  const incidents = [];
  for (let i = 0; i < count; i++) {
    const severity = randomItem(SEVERITY_LEVELS);
    const status = randomItem(['Open', 'Investigating', 'Resolved', 'Resolved', 'Resolved']);
    const createdMinutesAgo = randomInt(30, 1440 * 14);
    const createdAt = new Date(Date.now() - createdMinutesAgo * 60000);
    const resolvedAt = status === 'Resolved'
      ? new Date(createdAt.getTime() + randomInt(15, 480) * 60000)
      : null;

    incidents.push({
      id: `INC-${generateId()}`,
      title: randomItem(INCIDENT_TYPES),
      severity,
      status,
      service: randomItem(SERVICES),
      assignee: randomItem(DEVELOPERS),
      createdAt: createdAt.toISOString(),
      resolvedAt: resolvedAt ? resolvedAt.toISOString() : null,
      mttr: resolvedAt ? randomInt(15, 480) + ' min' : null
    });
  }

  return {
    incidents: incidents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    mttrTrend: generateTimeSeries(14, 15, 300),
    bySeverity: {
      Critical: randomInt(2, 6),
      High: randomInt(4, 10),
      Medium: randomInt(6, 15),
      Low: randomInt(3, 8)
    }
  };
}

// ---- Git Analytics ----
function generateGitAnalytics() {
  return {
    commitActivity: generateTimeSeries(30, 5, 40),
    pullRequests: {
      open: randomInt(5, 15),
      merged: randomInt(20, 60),
      closed: randomInt(3, 10),
      avgReviewTime: randomFloat(2, 12, 1) + ' hours'
    },
    branches: {
      total: BRANCHES.length + randomInt(5, 15),
      active: BRANCHES.length,
      stale: randomInt(3, 10)
    },
    topContributors: DEVELOPERS.slice(0, 5).map(name => ({
      name,
      commits: randomInt(15, 120),
      additions: randomInt(500, 5000),
      deletions: randomInt(100, 2000)
    })),
    codeChurn: generateTimeSeries(14, 100, 3000)
  };
}

module.exports = {
  generateOverview,
  generatePipelines,
  generateDeployments,
  generateInfrastructure,
  generateIncidents,
  generateGitAnalytics
};
