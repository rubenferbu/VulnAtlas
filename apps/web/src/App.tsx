import { useState } from 'react';
import type { Entry } from './domain/atlas';
import { Explorer } from './features/graph/Explorer';
export function App({ entries }: { entries: Entry[] }) {
  const [light, setLight] = useState(false);
  return (
    <div className={light ? 'light' : ''}>
      <header>
        <img width="32" height="32" alt="" src="/favicon.svg" />
        <strong>RUBENS</strong>
        <span>Curiosidad sin límites</span>
        <a className="method" href="/explorar/">Explorar V2</a>
        <a className="method" href="/metodo">
          Método
        </a>
        <button onClick={() => setLight(!light)}>
          {light ? 'Modo oscuro' : 'Modo claro'}
        </button>
      </header>
      <Explorer entries={entries} />
    </div>
  );
}
