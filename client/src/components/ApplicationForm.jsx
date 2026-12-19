import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PRIORITIES, STATUSES } from '../constants.js';
import { api } from '../api.js';

const empty = {
  company: '', role: '', status: 'wishlist', priority: 'medium', location: '', jobUrl: '',
  salary: '', appliedDate: '', jobDescription: '', notes: '',
};

export default function ApplicationForm({ application, onClose, onSaved }) {
  const editing = Boolean(application?.id);
  const [form, setForm] = useState(() =>
    editing ? { ...empty, ...application, appliedDate: application.appliedDate?.slice(0, 10) || '' } : empty
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const payload = Object.fromEntries(Object.keys(empty).map((k) => [k, form[k] ?? '']));
    try {
      const data = editing
        ? await api(`/applications/${application.id}`, { method: 'PATCH', body: payload })
        : await api('/applications', { method: 'POST', body: payload });
      onSaved(data.application, editing);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-label={editing ? 'Edit application' : 'New application'}>
        <header className="modal-head">
          <h2>{editing ? 'Edit application' : 'New application'}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <div className="modal-body">
          {error && <div className="alert" role="alert">{error}</div>}
          <div className="grid-2">
            <label className="field"><span>Company</span><input value={form.company} onChange={set('company')} autoFocus required /></label>
            <label className="field"><span>Role</span><input value={form.role} onChange={set('role')} required /></label>
            <label className="field"><span>Stage</span>
              <select value={form.status} onChange={set('status')}>
                {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label className="field"><span>Priority</span>
              <select value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
              </select>
            </label>
            <label className="field"><span>Location</span><input value={form.location} onChange={set('location')} /></label>
            <label className="field"><span>Salary</span><input value={form.salary} onChange={set('salary')} placeholder="e.g. 12 LPA" /></label>
            <label className="field"><span>Job link</span><input value={form.jobUrl} onChange={set('jobUrl')} placeholder="https://" /></label>
            <label className="field"><span>Applied on</span><input type="date" value={form.appliedDate} onChange={set('appliedDate')} /></label>
          </div>
          <label className="field">
            <span>Job description</span>
            <textarea rows={6} value={form.jobDescription} onChange={set('jobDescription')} placeholder="Paste the posting here to unlock AI analysis and cover letters." />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea rows={3} value={form.notes} onChange={set('notes')} placeholder="Referrals, contacts, follow-up dates..." />
          </label>
        </div>

        <footer className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add application'}</button>
        </footer>
      </form>
    </div>
  );
}
