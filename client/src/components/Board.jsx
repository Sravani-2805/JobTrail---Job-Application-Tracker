import { useState } from 'react';
import { MapPin, Sparkles } from 'lucide-react';
import { STATUSES, formatDate } from '../constants.js';

function Card({ app, onOpen }) {
  return (
    <article
      className="card"
      draggable
      tabIndex={0}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', app.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={() => onOpen(app.id)}
      onKeyDown={(e) => e.key === 'Enter' && onOpen(app.id)}
    >
      <div className="card-top">
        <h3>{app.company}</h3>
        <span className={`prio prio-${app.priority}`} title={`${app.priority} priority`} />
      </div>
      <p className="card-role">{app.role}</p>
      <div className="card-meta">
        {app.location && (
          <span><MapPin size={13} /> {app.location}</span>
        )}
        {app.appliedDate && <span>Applied {formatDate(app.appliedDate)}</span>}
        {app.aiInsights?.summary && (
          <span className="card-ai"><Sparkles size={13} /> Analysed</span>
        )}
      </div>
    </article>
  );
}

function Column({ status, apps, onOpen, onMove }) {
  const [over, setOver] = useState(false);
  return (
    <section
      className={`column ${over ? 'column-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData('text/plain');
        if (id) onMove(id, status.id);
      }}
    >
      <header className="column-head" style={{ '--stage': status.color }}>
        <h2>{status.label}</h2>
        <span className="count">{apps.length}</span>
      </header>
      <div className="column-body">
        {apps.length === 0 ? (
          <p className="column-empty">{status.hint}</p>
        ) : (
          apps.map((a) => <Card key={a.id} app={a} onOpen={onOpen} />)
        )}
      </div>
    </section>
  );
}

export default function Board({ apps, onOpen, onMove }) {
  return (
    <div className="board">
      {STATUSES.map((s) => (
        <Column key={s.id} status={s} apps={apps.filter((a) => a.status === s.id)} onOpen={onOpen} onMove={onMove} />
      ))}
    </div>
  );
}
