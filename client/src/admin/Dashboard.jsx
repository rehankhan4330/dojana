import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { adminApi } from './AdminApp.jsx';
import { Badge, Card, fmtDate, PageTitle } from './ui.jsx';

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const load = () =>
    adminApi('/stats')
      .then(setStats)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  if (error)
    return (
      <Card>
        <p className="font-semibold text-danger">{error}</p>
        <button type="button" className="btn btn-sm btn-cobalt mt-3" onClick={load}>
          Retry
        </button>
      </Card>
    );
  if (!stats) return <p className="text-muted">Loading…</p>;

  const maxStatus = Math.max(1, ...STATUSES.map((s) => stats.byStatus[s] || 0));
  const tiles = [
    ['This week', stats.week],
    ['This month', stats.month],
    ['Last 30 days', stats.last30],
    ['All time', stats.total],
  ];

  return (
    <>
      <PageTitle>Dashboard</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([l, v]) => (
          <Card key={l}>
            <p className="text-sm font-semibold text-muted">{l}</p>
            <p className="display-sm mt-1 text-4xl">{v}</p>
            <p className="text-sm text-muted">leads</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold">Leads by status</h2>
          <ul className="mt-4 grid gap-3">
            {STATUSES.map((s) => {
              const n = stats.byStatus[s] || 0;
              return (
                <li key={s} className="grid grid-cols-[90px_1fr_40px] items-center gap-3">
                  <Badge tone={s}>{s}</Badge>
                  <span className="h-3 overflow-hidden rounded-full bg-cream">
                    <span className="block h-full rounded-full bg-cobalt" style={{ width: `${(n / maxStatus) * 100}%` }} />
                  </span>
                  <span className="text-right font-bold">{n}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-muted">
            Last 30 days by type: {Object.entries(stats.byType30 || {}).map(([k, v]) => `${k} ${v}`).join(' · ') || 'none yet'}
          </p>
        </Card>
        <Card>
          <h2 className="text-lg font-bold">Most enquired products</h2>
          {stats.topProducts.length ? (
            <ol className="mt-4 grid gap-2">
              {stats.topProducts.map((p) => (
                <li key={p.name} className="flex justify-between gap-3 border-b border-line pb-2">
                  <span>{p.name}</span>
                  <span className="font-bold">{p.count}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-muted">No product enquiries yet.</p>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent leads</h2>
          <Link to="/admin/leads" className="font-semibold text-cobalt">
            All leads →
          </Link>
        </div>
        {stats.recent.length ? (
          <ul className="mt-3 divide-y divide-line">
            {stats.recent.map((l) => (
              <li key={l._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  <strong>{l.name}</strong> <span className="text-muted">{l.phone}</span>
                  <span className="block text-sm text-muted">
                    {l.productName || (l.type === 'custom' ? 'Custom sofa' : 'General enquiry')} · {fmtDate(l.createdAt)} · via {l.channel}
                  </span>
                </span>
                <Badge tone={l.status}>{l.status}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted">No leads yet. They will appear here as soon as someone sends an enquiry.</p>
        )}
      </Card>
    </>
  );
}
