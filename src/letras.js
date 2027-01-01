// ===== Letras instaladas en la PC (Chrome y Edge las entregan con permiso; en los demás se escribe el nombre) =====
const LPC = { l: [], todas: null }; try { const g = JSON.parse(localStorage.getItem('quimalia-letras') || '[]'); if (Array.isArray(g)) LPC.l = g.map(nomLetra).filter(Boolean).slice(0, 8); } catch { }
const letraId = n => { const i = LETRAS.findIndex(x => x[0].toLowerCase() === n.toLowerCase()); return i < 0 ? n : i; }, letraN = f => typeof f === 'string' ? f : LETRAS[f][0];
function usaLetra(n) { const f = letraId(n); if (typeof f === 'string') { LPC.l = [f, ...LPC.l.filter(x => x !== f)].slice(0, 8); try { localStorage.setItem('quimalia-letras', JSON.stringify(LPC.l)); } catch { } } return f; }
function opcLetras(s, f) { // las de Quimalia, las últimas que se usaron de la PC y el acceso a todas
  const l = typeof f === 'string' && !LPC.l.includes(f) ? [f, ...LPC.l] : LPC.l, k = l.join('|'); if (s.dataset.k !== k) { s.dataset.k = k; s.innerHTML = LETRAS.map(([n], i) => `<option value="${i}">${n}</option>`).join('') + (l.length ? `<optgroup label="De tu PC">${l.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>` : '') + '<option value="*">Todas las letras de mi PC…</option>'; } s.value = f;
}
const mideL = (fam, t = 'mmmWWiliCH₃0123') => { mtx.font = '40px ' + fam; return mtx.measureText(t).width; }, hayLetra = n => ['monospace', 'serif'].some(b => Math.abs(mideL(`'${n}', ${b}`) - mideL(b)) > .01);
async function leeLetras() { // null: el navegador no puede; []: no dio permiso
  if (LPC.todas) return LPC.todas; if (!window.queryLocalFonts) return null;
  try { const l = [...new Set((await queryLocalFonts()).map(f => nomLetra(f.family)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')); if (l.length) LPC.todas = l; return l; } catch (e) { return e.name === 'SecurityError' ? 'clic' : []; }
}
function ventLetras(act, fin) { // fin(letra o null)
  dialogo(`<h2>Letras de tu PC</h2><input id="lpq" type="search" placeholder="Buscar letra: Century, Garamond…" aria-label="Buscar letra" autocomplete="off"><div id="lpl" class="lpl"></div><p class="nota" id="lpn"></p><div class="pie"><button id="esx">Cancelar</button></div>`, 'lpc');
  const x = $('#esx'), cj = $('#lpl'), q = $('#lpq'), nt = $('#lpn'); 
  let L = null, ya = 0; const sale = f => { if (ya) return; ya = 1; dlg.oncancel = null; if (dlg.open) dlg.close(); fin(f); }, an = letraN(act);
  const pinta = () => { const t = norm(q.value.trim()), l = L.filter(n => norm(n).includes(t)); cj.innerHTML = l.map(n => `<button data-l="${esc(n)}" class="${n === an ? 'on' : ''}"><span>${esc(n)}</span><b style="font-family:${esc(`'${n}', Arial`)}">CH<sub>3</sub>–CO–NH<sub>2</sub></b></button>`).join('') || '<p class="nota">No hay ninguna letra con ese nombre.</p>'; nt.textContent = `${L.length} letras instaladas. Si abres la hoja en otra PC que no tenga esa letra, se verá en Arial.`; };
  const mano = m => { q.hidden = true; cj.innerHTML = `<p>${m}</p><label class="campo"><span>Nombre de la letra, como sale en Word</span><input id="lpm" maxlength="60" placeholder="Century Gothic" autocomplete="off"></label><div id="lpv" class="lpv">CH<sub>3</sub>–CO–NH<sub>2</sub></div><div class="pie"><button id="lpr">Intentar de nuevo</button><button id="lpu" class="pri" disabled>Usar esta letra</button></div>`; const i = $('#lpm'), b = $('#lpu'); nt.textContent = ''; $('#lpr').hidden = !window.queryLocalFonts; $('#lpr').onclick = carga; i.oninput = () => { const n = nomLetra(i.value), ok = n && hayLetra(n); b.disabled = !ok; $('#lpv').style.fontFamily = ok ? `'${n}', Arial` : ''; nt.textContent = i.value.trim() && !ok ? 'Esa letra no está instalada en esta PC. Revisa cómo se escribe.' : ''; }; b.onclick = () => sale(usaLetra(nomLetra(i.value))); i.onkeydown = e => { if (e.key === 'Enter' && !b.disabled) b.click(); }; i.focus(); };
  async function carga() {
    q.hidden = true; cj.innerHTML = '<p class="nota">Buscando tus letras. Si el navegador pregunta, pulsa «Permitir».</p>'; const l = await leeLetras(); if (ya || !dlg.open || !cj.isConnected) return;
    if (l === 'clic') { cj.innerHTML = '<button id="lpr" class="pri">Ver las letras de mi PC</button>'; return void ($('#lpr').onclick = carga); } if (!l) return mano('Este navegador no deja ver la lista completa; en Chrome y Edge sí. Aquí puedes escribir el nombre.');
    if (!l.length) return mano('El navegador no dio permiso para ver tus letras. Para darlo, pulsa el ícono que está junto a la dirección, arriba, y activa «Fuentes». También puedes escribir el nombre.'); L = l; q.hidden = false; pinta(); q.focus(); cj.querySelector('.on')?.scrollIntoView({ block: 'center' });
  }
  q.oninput = pinta; cj.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) sale(usaLetra(b.dataset.l)); }); x.onclick = () => sale(null); dlg.oncancel = e => { e.preventDefault(); sale(null); }; carga();
}
