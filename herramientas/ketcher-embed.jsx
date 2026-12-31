import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { Editor } from 'ketcher-react';
import { StandaloneStructServiceProvider } from 'ketcher-standalone/dist/jsNoRender';
import 'ketcher-react/dist/index.css';
const sp = new StandaloneStructServiceProvider();
const enviar = (t, d) => window.parent.postMessage({ kt: t, d }, '*');
let k = null;
window.addEventListener('message', async e => {
  if (e.source !== window.parent || !k) return;
  try {
    if (e.data.pon !== undefined) { await k.setMolecule(e.data.pon || ''); enviar('puesto'); }
    if (e.data.dame) enviar('mol', await k.getMolfile('v2000'));
  } catch (x) { enviar('error', String(x && x.message || x)); }
});
createRoot(document.getElementById('root')).render(<Editor staticResourcesUrl="" structServiceProvider={sp} disableMacromoleculesEditor errorHandler={m => enviar('aviso', String(m))} onInit={q => { k = q; window.ketcher = q; enviar('listo'); }} />);
