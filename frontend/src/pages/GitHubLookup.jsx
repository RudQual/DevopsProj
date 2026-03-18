import { useState } from 'react';

export default function GitHubLookup() {
  const [url, setUrl] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const parseGitHubUrl = (input) => {
    const cleaned = input.trim().replace(/\/+$/, '');
    // Match: https://github.com/owner/repo or owner/repo
    const match = cleaned.match(/(?:https?:\/\/github\.com\/)?([^\/\s]+)\/([^\/\s]+)/);
    if (match) return { owner: match[1], repo: match[2] };
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const parsed = parseGitHubUrl(url);
    if (!parsed) {
      setError('Invalid GitHub URL. Use format: https://github.com/owner/repo');
      return;
    }
    const { owner, repo } = parsed;
    const resultUrl = `/github-results/${owner}/${repo}`;

    // Open in new tab
    window.open(resultUrl, `_github_${owner}_${repo}`);

    // Add to history
    setHistory(prev => {
      const exists = prev.find(h => h.owner === owner && h.repo === repo);
      if (exists) return prev;
      return [{ owner, repo, openedAt: new Date().toISOString() }, ...prev];
    });
    setUrl('');
  };

  const openResult = (owner, repo) => {
    window.open(`/github-results/${owner}/${repo}`, `_github_${owner}_${repo}`);
  };

  return (
    <div>
      <div className="page-header">
        <h2>🔍 GitHub Repo Lookup</h2>
        <p>Paste any public GitHub repository URL to fetch live data — each result opens in a new tab</p>
      </div>

      {/* URL Input */}
      <div className="form-card" style={{ marginBottom: 24 }}>
        <div className="form-card-body" style={{ borderTop: 'none', paddingTop: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-row" style={{ alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 3 }}>
                <label className="form-label">GitHub Repository URL</label>
                <input
                  className="form-input"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://github.com/facebook/react"
                  id="github-url-input"
                  style={{ fontSize: '1rem', padding: '12px 16px' }}
                />
              </div>
              <div className="form-group" style={{ flex: 0 }}>
                <button type="submit" className="btn btn-primary" id="fetch-github-btn" style={{ whiteSpace: 'nowrap', padding: '12px 24px' }}>
                  🚀 Fetch & Open
                </button>
              </div>
            </div>
            {error && <p style={{ color: 'var(--accent-rose)', marginTop: 8, fontSize: '0.85rem' }}>{error}</p>}
          </form>
        </div>
      </div>

      {/* Quick Links */}
      <div className="form-card" style={{ marginBottom: 24 }}>
        <div className="form-card-header" style={{ cursor: 'default' }}>
          <div className="form-card-title"><span>⚡</span> Try These Repos</div>
        </div>
        <div className="form-card-body" style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              { owner: 'facebook', repo: 'react', label: '⚛️ React' },
              { owner: 'nodejs', repo: 'node', label: '🟢 Node.js' },
              { owner: 'microsoft', repo: 'vscode', label: '💻 VS Code' },
              { owner: 'torvalds', repo: 'linux', label: '🐧 Linux' },
            ].map(q => (
              <button
                key={`${q.owner}/${q.repo}`}
                className="btn"
                onClick={() => { setUrl(`https://github.com/${q.owner}/${q.repo}`); openResult(q.owner, q.repo); }}
                style={{ fontSize: '0.85rem' }}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="data-table-wrapper">
          <div className="data-table-header">
            <div className="data-table-title">📋 Recently Opened</div>
          </div>
          <table className="data-table" id="github-history-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map(h => (
                <tr key={`${h.owner}/${h.repo}`}>
                  <td style={{ fontWeight: 600 }}>{h.owner}/{h.repo}</td>
                  <td>
                    <button className="btn" onClick={() => openResult(h.owner, h.repo)} style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                      🔄 Re-open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Instructions */}
      <div style={{ marginTop: 32, padding: 20, background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
        <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>💡 How It Works</h3>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.8 }}>
          <div>1. Paste any <strong>public GitHub repo URL</strong> (e.g., https://github.com/owner/repo)</div>
          <div>2. Click <strong>"Fetch & Open"</strong> — results open in a <strong>new browser tab</strong></div>
          <div>3. Each tab shows: Repo info, Commits, Pull Requests, Issues, Contributors, Languages, CI/CD Workflows</div>
          <div>4. Data is fetched <strong>live from GitHub API</strong> (no tokens needed for public repos, ~60 requests/hour limit)</div>
        </div>
      </div>
    </div>
  );
}
