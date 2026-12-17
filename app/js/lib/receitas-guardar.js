/* 💾 GUARDAR E PUXAR AS RECEITAS — igual no AI Studio, no Caça-Bug, no Mini SK e no Jurídico (15/12)
   ☁️ Nuvem: um arquivo só (receitas/minhas-receitas.json) no SEU repositório PRIVADO do GitHub (sk-dados),
      o mesmo do "☁️ Repositório" dos apps. Qualquer app puxa as mesmas receitas. Mandar e puxar SOMAM: nada some.
   📋 Copiar · 📤 Compartilhar · ⬇ Baixar: para quando o celular não deixa baixar.
   O token fica só neste aparelho (o mesmo do ☁️ Repositório). Nunca cole token em chat. */
(function (G) {
  'use strict';
  if (G.SKReceitasGuardar) return;
  const CH = 'sk_repo', API = 'https://api.github.com', CAM = 'receitas/minhas-receitas.json', AUTO = 'sk_rc_auto';
  const cfg = () => { try { return Object.assign({ token: '', repo: 'sk-dados' }, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) { return { token: '', repo: 'sk-dados' }; } };
  const salvarCfg = (d) => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) {} };
  const temToken = () => !!cfg().token;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = (s) => { const u8 = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(b); };
  const dec = (b) => { const s = atob(String(b).replace(/\s+/g, '')); const u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return new TextDecoder().decode(u8); };
  const limpo = (c) => String(c || '').replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
  function juntar(velha, novas) {
    if (G.SKReceitasJuntar) return G.SKReceitasJuntar(velha, novas);
    const lista = (velha || []).slice(); let n = 0, rep = 0;
    for (const r of novas || []) { if (!r || !r.code) continue; if (lista.some((x) => limpo(x.code) === limpo(r.code))) { rep++; continue; } lista.push(r); n++; }
    return { lista, novas: n, repetidas: rep };
  }

  async function gh(metodo, caminho, corpo, raw) {
    const c = cfg(); if (!c.token) throw new Error('Ponha o token do GitHub primeiro (☁️ abaixo).');
    const r = await fetch(API + caminho, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + c.token, Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json' }, corpo ? { 'Content-Type': 'application/json' } : {}), body: corpo ? JSON.stringify(corpo) : undefined });
    if (!r.ok) { const e = new Error(r.status === 401 ? 'O GitHub não aceitou o token (vencido ou errado).' : r.status === 403 ? 'O token não tem permissão: precisa de "Contents: Read and write" (ou "repo" no token clássico).' : r.status === 404 ? 'não achei' : 'GitHub respondeu ' + r.status); e.status = r.status; throw e; }
    return raw ? r.text() : r.status === 204 ? null : r.json();
  }
  let login = '';
  async function base() {
    if (!login) login = (await gh('GET', '/user')).login;
    const c = cfg(), rp = '/repos/' + login + '/' + c.repo;
    try { await gh('GET', rp); }
    catch (e) { if (e.status !== 404) throw e; await gh('POST', '/user/repos', { name: c.repo, private: true, auto_init: true, description: 'Backups e receitas dos apps SK (privado)' }); await new Promise((ok) => setTimeout(ok, 1500)); }
    return rp + '/contents/' + CAM;
  }
  async function lerNuvem() {
    const cam = await base();
    let j; try { j = await gh('GET', cam); } catch (e) { if (e.status === 404) return { lista: [], sha: null, cam }; throw e; }
    const txt = j.content && j.encoding === 'base64' ? dec(j.content) : await gh('GET', cam, null, true);
    let lista = []; try { lista = JSON.parse(txt); } catch (e) { if (G.SKReceitasLer) lista = G.SKReceitasLer(txt, 'nuvem.json'); }
    return { lista: Array.isArray(lista) ? lista : [], sha: j.sha, cam };
  }
  async function mandarNuvem(local) {
    const n = await lerNuvem(), j = juntar(n.lista, local || []);
    if (n.sha && !j.novas) return { total: j.lista.length, novas: 0 };
    await gh('PUT', n.cam, Object.assign({ message: 'SK receitas: ' + j.lista.length, content: enc(JSON.stringify(j.lista, null, 1)) }, n.sha ? { sha: n.sha } : {}));
    return { total: j.lista.length, novas: j.novas };
  }

  // guarda sozinho na nuvem depois de cada mudança (se tiver token e a opção ligada)
  let timer = 0;
  function auto(lista) {
    if (!temToken() || localStorage.getItem(AUTO) === '0') return;
    clearTimeout(timer);
    timer = setTimeout(() => { mandarNuvem(lista).catch((e) => console.warn('receitas → nuvem:', e.message)); }, 2500);
  }

  function copiarTexto(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => true, () => copiarVelho(t));
    return Promise.resolve(copiarVelho(t));
  }
  function copiarVelho(t) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
  function baixar(nome, txt) {
    try { if (G.parent !== G && G.parent.J && G.parent.J.baixar) return G.parent.J.baixar(nome, new Blob([txt], { type: 'application/json' })); } catch (e) {}
    const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = nome; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }
  async function compartilhar(nome, txt) {
    const f = new File([txt], nome, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: nome }); return 'arquivo'; }
    if (navigator.share) { await navigator.share({ title: nome, text: txt }); return 'texto'; }
    baixar(nome, txt); return 'baixado';
  }

  /* Põe o painel dentro de `el`. o = { ler: async () => lista, gravar: async (lista) => bool, toast(t, tipo), depois() } */
  function painel(el, o) {
    const toast = o.toast || ((t) => { try { alert(t); } catch (e) {} });
    const B = o.classe || 'btn';
    const nomeArq = () => 'minhas-receitas-' + new Date().toISOString().slice(0, 10) + '.json';
    const desenhar = () => {
      const tk = temToken(), au = localStorage.getItem(AUTO) !== '0';
      el.innerHTML =
        '<div style="display:flex;flex-direction:column;gap:8px">' +
        '<div style="font-weight:700">💾 Guardar as receitas (para nunca perder)</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
        '<button class="' + B + '" data-g="copiar">📋 Copiar todas</button>' +
        '<button class="' + B + '" data-g="share">📤 Compartilhar</button>' +
        '<button class="' + B + '" data-g="baixar">⬇ Baixar .json</button></div>' +
        '<div style="font-size:12px;opacity:.8">Para trazer de volta em outro app: lá em Receitas, <b>📋 Colar da IA</b> (cole o que copiou) ou <b>⬆ Arquivos</b> (o .json). As repetidas não entram.</div>' +
        '<div style="border-top:1px solid rgba(128,128,128,.3);padding-top:8px;font-weight:700">☁️ Nuvem (seu GitHub privado — o mesmo em todos os apps)</div>' +
        (tk
          ? '<div style="display:flex;flex-wrap:wrap;gap:6px"><button class="' + B + ' primary" data-g="mandar">☁️⬆ Mandar para a nuvem</button><button class="' + B + ' primary" data-g="puxar">☁️⬇ Puxar da nuvem</button></div>' +
            '<label style="font-size:13px"><input type="checkbox" data-g="auto"' + (au ? ' checked' : '') + '> guardar sozinho na nuvem toda vez que eu salvar uma receita</label>' +
            '<div style="font-size:12px;opacity:.8">Mandar e puxar <b>somam</b> (nada é apagado na nuvem). Arquivo: <code>' + esc(cfg().repo) + '/' + CAM + '</code>. <a href="#" data-g="trocar">trocar token</a></div>'
          : '<div style="font-size:13px">Precisa do token do GitHub <b>uma vez</b> (o mesmo do ☁️ Repositório; se já pôs lá, aqui já aparece). Crie em github.com → Settings → Developer settings → Personal access tokens, com <b>Contents: Read and write</b> (ou "repo" no clássico). <b>Nunca cole o token em chat</b>: só aqui.</div>' +
            '<div style="display:flex;gap:6px"><input type="password" data-g="tk" placeholder="token do GitHub (fica só neste aparelho)" autocomplete="off" style="flex:1;min-width:0;padding:8px;font-size:14px"><button class="' + B + ' primary" data-g="salvar">Guardar</button></div>') +
        '<div data-g="st" style="font-size:13px"></div></div>';
    };
    const st = (t) => { const s = el.querySelector('[data-g="st"]'); if (s) s.textContent = t; };
    desenhar();
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-g]'); if (!b || b.tagName === 'INPUT') return;
      const g = b.dataset.g; if (g === 'st') return;
      e.preventDefault();
      try {
        if (g === 'salvar') { const v = el.querySelector('[data-g="tk"]').value.trim(); if (!v) return toast('Cole o token no campo.', 'warn'); const c = cfg(); c.token = v; salvarCfg(c); login = ''; desenhar(); st('Token guardado neste aparelho. Agora toque em ☁️⬆ Mandar.'); return; }
        if (g === 'trocar') { if (!confirm('Tirar o token deste aparelho? (as receitas não são apagadas)')) return; const c = cfg(); c.token = ''; salvarCfg(c); login = ''; desenhar(); return; }
        const lista = await o.ler();
        if (g === 'copiar' || g === 'share' || g === 'baixar') {
          if (!lista.length) return toast('Ainda não tem receita sua para guardar.', 'warn');
          const txt = JSON.stringify(lista, null, 1);
          if (g === 'copiar') { const ok = await copiarTexto(txt); toast(ok ? '📋 ' + lista.length + ' receita(s) copiadas. Cole no outro app (📋 Colar da IA) ou numa nota.' : 'O celular não deixou copiar. Use 📤 Compartilhar.', ok ? 'success' : 'warn'); }
          else if (g === 'share') { const r = await compartilhar(nomeArq(), txt); toast(r === 'baixado' ? '⬇ Baixado.' : '📤 Pronto: escolha onde guardar (Drive, WhatsApp, e-mail…).', 'success'); }
          else { baixar(nomeArq(), txt); toast('⬇ ' + lista.length + ' receita(s) no arquivo ' + nomeArq() + '.', 'success'); }
          return;
        }
        if (g === 'mandar') { b.disabled = true; st('Mandando…'); const r = await mandarNuvem(lista); st('✅ Na nuvem: ' + r.total + ' receita(s)' + (r.novas ? ' (' + r.novas + ' nova(s) agora)' : ' (já estava tudo lá)') + '.'); toast('☁️ Receitas guardadas na nuvem.', 'success'); }
        if (g === 'puxar') { b.disabled = true; st('Puxando…'); const n = await lerNuvem(); if (!n.lista.length) { st('A nuvem ainda está vazia. Toque em ☁️⬆ Mandar no app onde estão as suas receitas.'); return; } const j = juntar(lista, n.lista); if (j.novas) await o.gravar(j.lista); st('✅ ' + j.novas + ' receita(s) nova(s) vieram da nuvem' + (j.repetidas ? ' · ' + j.repetidas + ' já estavam aqui' : '') + '.'); toast('☁️ ' + j.novas + ' receita(s) puxadas.', 'success'); if (o.depois) o.depois(); }
      } catch (x) { st('❌ ' + x.message); toast(x.message, 'error'); }
      finally { b.disabled = false; }
    });
    el.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.g === 'auto') { try { localStorage.setItem(AUTO, e.target.checked ? '1' : '0'); } catch (x) {} } });
  }

  G.SKReceitasGuardar = { painel, auto, mandarNuvem, lerNuvem, temToken };
})(typeof window !== 'undefined' ? window : self);
