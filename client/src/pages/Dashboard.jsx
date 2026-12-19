import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { api } from '../api.js';
import Topbar from '../components/Topbar.jsx';
import Pipeline from '../components/Pipeline.jsx';
import Board from '../components/Board.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';
import DetailDrawer from '../components/DetailDrawer.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Dashboard() {
  const toast = useToast();
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState(null);
  const [ai, setAi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('all');
  const [form, setForm] = useState(null); // null = closed, {} = new, app = edit
  const [selectedId, setSelectedId] = useState(null);

  const refreshStats = useCallback(() => api('/applications/stats').then(setStats).catch(() => {}), []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [list, s] = await Promise.all([api('/applications'), api('/applications/stats')]);
      setApps(list.applications);
      setStats(s);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    api('/ai/status').then(setAi).catch(() => setAi({ online: false, modelInstalled: false, model: 'model' }));
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter(
      (a) =>
        (priority === 'all' || a.priority === priority) &&
        (!q || [a.company, a.role, a.location].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [apps, query, priority]);

  const selected = apps.find((a) => a.id === selectedId) || null;
  const replace = (app) => setApps((list) => list.map((a) => (a.id === app.id ? app : a)));

  async function move(id, status) {
    const current = apps.find((a) => a.id === id);
    if (!current || current.status === status) return;
    replace({ ...current, status });
    try {
      const data = await api(`/applications/${id}`, { method: 'PATCH', body: { status } });
      replace(data.application);
      refreshStats();
    } catch (err) {
      replace(current);
      toast(err.message, 'error');
    }
  }

  // The drawer reuses one handler: pass `true` to persist a stage change, otherwise the app is already saved.
  const handleChange = (app, persistStatus = false) => (persistStatus ? move(app.id, app.status) : replace(app));

  function handleSaved(app, wasEdit) {
    setApps((list) => (wasEdit ? list.map((a) => (a.id === app.id ? app : a)) : [app, ...list]));
    setForm(null);
    refreshStats();
    toast(wasEdit ? 'Changes saved.' : 'Application added.', 'success');
  }

  async function handleDelete(app) {
    if (!window.confirm(`Delete ${app.company} - ${app.role}? This cannot be undone.`)) return;
    try {
      await api(`/applications/${app.id}`, { method: 'DELETE' });
      setApps((list) => list.filter((a) => a.id !== app.id));
      setSelectedId(null);
      refreshStats();
      toast('Application deleted.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <div className="shell">
      <Topbar ai={ai} />
      <main className="page">
        <Pipeline stats={stats} />

        <div className="toolbar">
          <label className="search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company, role or location" aria-label="Search applications" />
          </label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button className="btn btn-primary" onClick={() => setForm({})}><Plus size={16} /> New application</button>
        </div>

        {loadError ? (
          <div className="state">
            <p>{loadError}</p>
            <button className="btn" onClick={load}>Try again</button>
          </div>
        ) : loading ? (
          <div className="state"><div className="spinner" aria-label="Loading" /></div>
        ) : apps.length === 0 ? (
          <div className="state">
            <h2>Nothing tracked yet</h2>
            <p>Add the first role you are interested in. You can move it along as things progress.</p>
            <button className="btn btn-primary" onClick={() => setForm({})}><Plus size={16} /> Add your first application</button>
          </div>
        ) : (
          <Board apps={visible} onOpen={setSelectedId} onMove={move} />
        )}
      </main>

      {form && <ApplicationForm application={form} onClose={() => setForm(null)} onSaved={handleSaved} />}
      {selected && !form && (
        <DetailDrawer
          application={selected}
          ai={ai}
          onClose={() => setSelectedId(null)}
          onEdit={setForm}
          onDelete={handleDelete}
          onChange={handleChange}
        />
      )}
    </div>
  );
}
