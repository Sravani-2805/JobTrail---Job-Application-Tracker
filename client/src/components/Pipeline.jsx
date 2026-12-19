import { STATUSES } from '../constants.js';

/** The page's signature element: a segmented trail showing where applications sit. */
export default function Pipeline({ stats }) {
  const total = stats?.total || 0;
  return (
    <section className="pipeline" aria-label="Pipeline overview">
      <div className="pipeline-head">
        <h1>{total ? `${total} ${total === 1 ? 'application' : 'applications'} on the trail` : 'Your trail starts here'}</h1>
        {stats?.submitted > 0 && (
          <p>
            <strong>{stats.responseRate}%</strong> of submitted applications have had a response.
          </p>
        )}
      </div>
      <div className="trail" role="img" aria-label="Applications by stage">
        {total === 0 ? (
          <span className="trail-seg trail-empty" />
        ) : (
          STATUSES.map((s) =>
            stats.byStatus[s.id] ? (
              <span key={s.id} className="trail-seg" style={{ flexGrow: stats.byStatus[s.id], background: s.color }} />
            ) : null
          )
        )}
      </div>
      <ul className="trail-legend">
        {STATUSES.map((s) => (
          <li key={s.id}>
            <i style={{ background: s.color }} />
            {s.label} <b>{stats?.byStatus[s.id] ?? 0}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
