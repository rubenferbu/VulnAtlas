import { createRoot } from 'react-dom/client';
import { atlas } from './data/selection';
import { App } from './App';
declare const KEV_TSV: string;
createRoot(document.getElementById('root')!).render(
  <App entries={atlas(KEV_TSV)} />,
);
