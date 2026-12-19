import { LogOut } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Topbar({ ai }) {
  const { user, logout } = useAuth();
  const label = !ai ? 'Checking AI...' : !ai.online ? 'Ollama offline' : !ai.modelInstalled ? `Pull ${ai.model}` : `${ai.model} ready`;
  const tone = !ai ? 'wait' : ai.online && ai.modelInstalled ? 'ok' : 'warn';
  const title = ai?.online
    ? ai.modelInstalled ? 'Local AI is ready' : `Run: ollama pull ${ai.model}`
    : 'Start Ollama with: ollama serve';

  return (
    <header className="topbar">
      <Logo />
      <div className="topbar-right">
        <span className={`ai-pill ai-${tone}`} title={title}>
          <i /> {label}
        </span>
        <span className="who">{user.name}</span>
        <button className="btn btn-ghost btn-icon" onClick={logout} aria-label="Sign out" title="Sign out">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
