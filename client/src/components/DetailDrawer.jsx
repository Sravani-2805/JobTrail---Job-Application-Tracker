import { useEffect, useState } from 'react';
import { Copy, ExternalLink, Pencil, Sparkles, Trash2, X } from 'lucide-react';
import { STATUSES, statusLabel } from '../constants.js';
import { api } from '../api.js';
import { useToast } from '../context/ToastContext.jsx';

const TABS = ['Overview', 'AI insights', 'Cover letter'];

function List({ title, items }) {
  if (!items?.length) return null;
  return (
    <div className="ai-block">
      <h4>{title}</h4>
      <ul>{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </div>
  );
}

export default function DetailDrawer({ application, ai, onClose, onEdit, onDelete, onChange }) {
  const toast = useToast();
  const [tab, setTab] = useState('Overview');
  const [busy, setBusy] = useState('');
  const [tone, setTone] = useState('professional');
  const hasJD = application.jobDescription?.trim().length >= 30;
  const aiReady = ai?.online && ai?.modelInstalled;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function run(kind, path, body, doneMessage) {
    setBusy(kind);
    try {
      const data = await api(path, { method: 'POST', body });
      onChange(data.application);
      toast(doneMessage, 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy('');
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(application.coverLetter);
      toast('Cover letter copied.', 'success');
    } catch {
      toast('Could not copy. Select the text and copy manually.', 'error');
    }
  };

  const aiHint = !hasJD
    ? 'Add a job description to this application first.'
    : !ai?.online ? 'Ollama is offline. Start it with "ollama serve".'
    : !ai.modelInstalled ? `Model not installed. Run "ollama pull ${ai.model}".` : '';

  const insights = application.aiInsights;

  return (
    <div className="overlay overlay-right" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`${application.company} details`}>
        <header className="drawer-head">
          <div>
            <h2>{application.company}</h2>
            <p>{application.role}</p>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <div className="drawer-actions">
          <select
            value={application.status}
            onChange={(e) => onChange({ ...application, status: e.target.value }, true)}
            aria-label="Change stage"
          >
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <button className="btn" onClick={() => onEdit(application)}><Pencil size={15} /> Edit</button>
          <button className="btn btn-danger" onClick={() => onDelete(application)}><Trash2 size={15} /> Delete</button>
        </div>

        <nav className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'tab tab-on' : 'tab'} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>

        <div className="drawer-body">
          {tab === 'Overview' && (
            <>
              <dl className="facts">
                <div><dt>Stage</dt><dd>{statusLabel(application.status)}</dd></div>
                <div><dt>Priority</dt><dd>{application.priority}</dd></div>
                {application.location && <div><dt>Location</dt><dd>{application.location}</dd></div>}
                {application.salary && <div><dt>Salary</dt><dd>{application.salary}</dd></div>}
                {application.appliedDate && <div><dt>Applied</dt><dd>{new Date(application.appliedDate).toLocaleDateString()}</dd></div>}
              </dl>
              {application.jobUrl && (
                <a className="link" href={application.jobUrl} target="_blank" rel="noreferrer noopener">
                  Open job posting <ExternalLink size={13} />
                </a>
              )}
              {application.notes && <div className="ai-block"><h4>Notes</h4><p className="pre">{application.notes}</p></div>}
              {application.jobDescription && <div className="ai-block"><h4>Job description</h4><p className="pre muted">{application.jobDescription}</p></div>}
            </>
          )}

          {tab === 'AI insights' && (
            <>
              <button
                className="btn btn-primary"
                disabled={!!busy || !!aiHint}
                onClick={() => run('analyze', '/ai/analyze', { applicationId: application.id }, 'Analysis ready.')}
              >
                <Sparkles size={15} /> {busy === 'analyze' ? 'Reading the posting...' : insights ? 'Re-analyse' : 'Analyse job description'}
              </button>
              {aiHint && <p className="hint">{aiHint}</p>}
              {busy === 'analyze' && <p className="hint">Running on your machine. This can take up to a minute.</p>}
              {insights ? (
                <div className="ai-result">
                  <div className="ai-block"><h4>Summary</h4><p>{insights.summary}</p></div>
                  {insights.keySkills?.length > 0 && (
                    <div className="ai-block">
                      <h4>Skills to emphasise</h4>
                      <div className="chips">{insights.keySkills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                    </div>
                  )}
                  <List title="Likely interview questions" items={insights.interviewQuestions} />
                  <List title="Tailoring tips" items={insights.tips} />
                </div>
              ) : (
                !aiHint && !busy && <p className="empty-note">No analysis yet. Run one to get a summary, key skills and practice questions.</p>
              )}
            </>
          )}

          {tab === 'Cover letter' && (
            <>
              <div className="row">
                <select value={tone} onChange={(e) => setTone(e.target.value)} aria-label="Tone">
                  <option value="professional">Professional</option>
                  <option value="enthusiastic">Enthusiastic</option>
                  <option value="concise">Concise</option>
                </select>
                <button
                  className="btn btn-primary"
                  disabled={!!busy || !!aiHint}
                  onClick={() => run('letter', '/ai/cover-letter', { applicationId: application.id, tone }, 'Cover letter drafted.')}
                >
                  <Sparkles size={15} /> {busy === 'letter' ? 'Writing...' : application.coverLetter ? 'Rewrite' : 'Draft cover letter'}
                </button>
              </div>
              {aiHint && <p className="hint">{aiHint}</p>}
              {busy === 'letter' && <p className="hint">Running on your machine. This can take up to a minute.</p>}
              {application.coverLetter ? (
                <div className="letter">
                  <button className="btn btn-ghost copy" onClick={copy}><Copy size={14} /> Copy</button>
                  <p className="pre">{application.coverLetter}</p>
                </div>
              ) : (
                !aiHint && !busy && <p className="empty-note">No draft yet. Choose a tone and generate one, then edit it to sound like you.</p>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
