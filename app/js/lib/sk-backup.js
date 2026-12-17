/* =========================================================================
   💾 SK BACKUP + ♻️ RESTAURADOR (17/12) — o mesmo no Jurídico, no Mini SK e onde precisar
   • 💾 Guardar: escolha arquivos (do celular ou do PC) → vão num .zip para o SEU GitHub PRIVADO
     (repositório sk-dados, pasta backups/). Não enche o aparelho. Arquivo grande vai em partes.
   • ☁️ Meus backups: lista o que está guardado → 👁 ver → ⬇ baixar tudo ou só um arquivo.
   • ♻️ Restaurador: jogue QUALQUER backup (.zip da Replit, backup .json do AI Studio, do Mini SK,
     do jurídico, lista de receitas…) → ele reconhece, mostra os arquivos de dentro e devolve.
   O token fica só neste aparelho (o mesmo do ☁️ Repositório e das 📜 Receitas). Nunca cole token em chat.
   ========================================================================= */
(function (G) {
  'use strict';
  if (G.SKBackup) return;
  const CH = 'sk_repo', API = 'https://api.github.com', PARTE = 20 * 1024 * 1024;
  const cfg = () => { try { return Object.assign({ token: '', repo: 'sk-dados' }, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) { return { token: '', repo: 'sk-dados' }; } };
  const salvarCfg = (d) => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) {} };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tam = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (b) => { const s = atob(String(b).replace(/\s+/g, '')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };

  async function gh(metodo, caminho, corpo, aceitar) {
    const c = cfg(); if (!c.token) throw new Error('Ponha o token do GitHub primeiro (campo 🔑 aqui em cima).');
    const r = await fetch(API + caminho, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + c.token, Accept: aceitar === 'raw' ? 'application/vnd.github.raw' : (aceitar || 'application/vnd.github+json') }, corpo ? { 'Content-Type': 'application/json' } : {}), body: corpo ? JSON.stringify(corpo) : undefined });
    if (!r.ok) { const e = new Error(r.status === 401 ? 'O GitHub não aceitou o token (vencido ou errado).' : r.status === 403 ? 'O token não tem permissão: precisa de "Contents: Read and write" (ou "repo" no clássico).' : r.status === 404 ? 'não achei' : r.status === 422 ? 'o GitHub recusou (arquivo grande demais?)' : 'GitHub respondeu ' + r.status); e.status = r.status; throw e; }
    if (aceitar === 'raw') return new Uint8Array(await r.arrayBuffer());
    return r.status === 204 ? null : r.json();
  }
  let login = '';
  async function repo() {
    if (!login) login = (await gh('GET', '/user')).login;
    const rp = '/repos/' + login + '/' + cfg().repo;
    try { await gh('GET', rp); }
    catch (e) { if (e.status !== 404) throw e; await gh('POST', '/user/repos', { name: cfg().repo, private: true, auto_init: true, description: 'Backups e receitas dos apps SK (privado)' }); await new Promise((ok) => setTimeout(ok, 2000)); }
    return rp;
  }
  async function porArquivo(rp, cam, u8, msg) {
    let sha; try { sha = (await gh('GET', rp + '/contents/' + cam)).sha; } catch (e) { if (e.status !== 404) throw e; }
    await gh('PUT', rp + '/contents/' + cam, Object.assign({ message: msg, content: b64(u8) }, sha ? { sha } : {}));
  }
  async function pegarArquivo(rp, cam) { return gh('GET', rp + '/contents/' + cam.split('/').map(encodeURIComponent).join('/'), null, 'raw').then(null, async () => unb64((await gh('GET', rp + '/contents/' + cam)).content)); }

  // 💾 GUARDAR: junta tudo num .zip e manda (em partes de 20 MB)
  async function guardar(files, nome, app, prog) {
    if (!G.JSZip) throw new Error('falta a peça de zip (precisa de internet na primeira vez)');
    const z = new JSZip(), lista = [];
    let i = 0;
    for (const f of files) { const cam = (f.webkitRelativePath || f.name); z.file(cam, f); lista.push({ p: cam, t: f.size }); prog('📦 juntando ' + (++i) + ' de ' + files.length + '…'); }
    const zip = await z.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 } }, (m) => prog('📦 compactando ' + Math.round(m.percent) + '%'));
    const rp = await repo(), quando = new Date(), carimbo = quando.toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
    const pasta = 'backups/' + carimbo + '_' + (String(nome || 'backup').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'backup');
    const partes = Math.max(1, Math.ceil(zip.length / PARTE));
    for (let k = 0; k < partes; k++) {
      prog('☁️ mandando' + (partes > 1 ? ' parte ' + (k + 1) + ' de ' + partes : '') + ' (' + tam(Math.min(PARTE, zip.length - k * PARTE)) + ')…');
      await porArquivo(rp, pasta + '/backup.zip' + (partes > 1 ? '.' + String(k + 1).padStart(3, '0') : ''), zip.subarray(k * PARTE, (k + 1) * PARTE), 'Backup ' + carimbo + (partes > 1 ? ' parte ' + (k + 1) : ''));
    }
    const info = { nome: nome || 'backup', quando: quando.toISOString(), app: app || '', aparelho: navigator.userAgent.slice(0, 120), partes, tamanhoZip: zip.length, arquivos: lista };
    await porArquivo(rp, pasta + '/LEIA-ME.json', new TextEncoder().encode(JSON.stringify(info, null, 1)), 'Backup ' + carimbo + ' (lista)');
    return { pasta, partes, tamanho: zip.length, n: lista.length };
  }
  async function listar() {
    const rp = await repo();
    let l; try { l = await gh('GET', rp + '/contents/backups'); } catch (e) { if (e.status === 404) return []; throw e; }
    return l.filter((x) => x.type === 'dir').map((x) => x.name).sort().reverse();
  }
  async function abrirBackup(nomePasta, prog) {
    const rp = await repo(), pasta = 'backups/' + nomePasta;
    const info = JSON.parse(new TextDecoder().decode(await pegarArquivo(rp, pasta + '/LEIA-ME.json')));
    const pedacos = [];
    for (let k = 0; k < info.partes; k++) { prog('⬇ baixando' + (info.partes > 1 ? ' parte ' + (k + 1) + ' de ' + info.partes : '') + '…'); pedacos.push(await pegarArquivo(rp, pasta + '/backup.zip' + (info.partes > 1 ? '.' + String(k + 1).padStart(3, '0') : ''))); }
    const total = pedacos.reduce((s, p) => s + p.length, 0), zip = new Uint8Array(total); let o = 0; for (const p of pedacos) { zip.set(p, o); o += p.length; }
    return { info, zip };
  }

  // ♻️ RESTAURADOR: reconhece o backup e acha os ARQUIVOS de dentro
  const CAMPOS_NOME = ['path', 'caminho', 'p', 'nome', 'name', 'filename', 'arquivo', 'file', 'titulo', 'title', 'id'];
  const CAMPOS_TXT = ['content', 'conteudo', 'conteúdo', 'code', 'codigo', 'código', 't', 'texto', 'text', 'html', 'src', 'source', 'data', 'body'];
  function arquivosDoJSON(j) {
    const achados = {}; let n = 0;
    const ext = (o, nome) => /\.\w{1,6}$/.test(nome) ? nome : nome + '.' + ((o.tipo || o.type || o.lang || o.mode || (/<html|<!doctype/i.test(o.__t) ? 'html' : 'txt')).toString().replace(/^text\//, '').replace(/[^\w]/g, '').slice(0, 6) || 'txt');
    const visita = (v, caminho, prof) => {
      if (prof > 8 || n > 5000 || v == null) return;
      if (Array.isArray(v)) { v.forEach((x, i) => visita(x, caminho + '/' + i, prof + 1)); return; }
      if (typeof v !== 'object') return;
      const kn = CAMPOS_NOME.find((k) => typeof v[k] === 'string' && v[k].trim()), kt = CAMPOS_TXT.find((k) => typeof v[k] === 'string' && v[k].length > 0);
      if (kn && kt && kn !== kt) { v.__t = v[kt]; let nome = v[kn].trim().replace(/[\\:*?"<>|]+/g, '_').replace(/^\/+/, ''); nome = ext(v, nome); let f = nome, i = 2; while (achados[f] != null) f = nome.replace(/(\.\w+)?$/, ' (' + i++ + ')$1'); achados[f] = v[kt]; n++; delete v.__t; }
      // mapa { "pasta/arquivo.js": "conteúdo" }
      const ks = Object.keys(v); if (ks.length && ks.filter((k) => /\.[a-z0-9]{1,6}$/i.test(k) && typeof v[k] === 'string').length >= Math.max(1, ks.length * 0.6)) { for (const k of ks) if (typeof v[k] === 'string') { achados[k] = v[k]; n++; } return; }
      for (const k of ks) if (typeof v[k] === 'object') visita(v[k], caminho + '/' + k, prof + 1);
    };
    visita(j, '', 0);
    return achados;
  }
  async function reconhecer(f) {
    const nome = f.name || 'backup';
    if (/\.zip$/i.test(nome) || (f.type || '').includes('zip')) {
      const z = await JSZip.loadAsync(f), arq = [];
      for (const k of Object.keys(z.files)) if (!z.files[k].dir) arq.push(k);
      const tipo = arq.some((k) => /(^|\/)\.replit$|replit\.nix$/.test(k)) ? '📦 Projeto da Replit' : arq.some((k) => /(^|\/)package\.json$/.test(k)) ? '📦 Projeto Node/React' : arq.some((k) => /(^|\/)index\.html$/i.test(k)) ? '🌐 Projeto HTML' : '📦 Zip';
      return { tipo, zip: z, lista: arq.sort() };
    }
    const txt = await f.text(); let j;
    try { j = JSON.parse(txt); } catch (e) { return { tipo: '📄 Arquivo de texto', textos: { [nome]: txt } }; }
    const chaves = Object.keys(j || {}).slice(0, 30).join(' ');
    const tipo = /ais[:_]|AI.?Studio|userInput/i.test(txt.slice(0, 5000)) ? '⚡ Backup do AI Studio' : /projetos|playground|minisk/i.test(chaves) ? '🧩 Backup do Mini SK' : /clientes|modelos|ementas|juridico|jur_/i.test(chaves) ? '⚖️ Backup do jurídico' : Array.isArray(j) && j.some((x) => x && x.code) ? '📜 Lista de receitas' : '🗂 Backup .json';
    return { tipo, textos: arquivosDoJSON(j), json: j };
  }

  // ───────── tela ─────────
  function montar(el, o) {
    o = o || {};
    const aviso = o.aviso || ((t) => { try { alert(t); } catch (e) {} });
    const baixar = o.baixar || ((n, d) => { const u = URL.createObjectURL(d instanceof Blob ? d : new Blob([d])), a = document.createElement('a'); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); });
    const B = o.classe || 'bt';
    let aberto = null; // { titulo, zip?:JSZip, lista?:[], textos?:{} }
    el.innerHTML =
      '<div class="cartao sb-c" style="max-width:860px"><h2 style="margin:0 0 6px">💾 Backup e ♻️ Restaurador</h2>' +
      '<p class="peq mut" style="margin:0 0 10px">Guarde no <b>seu GitHub privado</b> (não ocupa o aparelho) antes de apagar, e traga de volta quando quiser. O ♻️ Restaurador abre qualquer backup.</p>' +
      '<div class="linha" style="gap:6px;flex-wrap:wrap"><input type="password" id="sb-tk" placeholder="🔑 token do GitHub (fica só neste aparelho)" autocomplete="off" style="flex:1;min-width:200px"><button class="' + B + '" id="sb-tk-ok">Guardar token</button></div>' +
      '<div id="sb-tk-st" class="peq mut" style="margin:4px 0 10px"></div>' +
      '<h3 style="margin:10px 0 6px">💾 Guardar agora</h3>' +
      '<div class="linha" style="gap:6px;flex-wrap:wrap"><input id="sb-nome" placeholder="nome do backup (ex.: celular-downloads)" style="flex:1;min-width:180px"><button class="' + B + ' forte" id="sb-arq">📎 Escolher arquivos</button><button class="' + B + '" id="sb-pasta">📂 Escolher uma pasta</button></div>' +
      '<input type="file" id="sb-f" multiple hidden><input type="file" id="sb-fp" webkitdirectory hidden>' +
      '<div id="sb-st" class="peq" style="margin:6px 0"></div>' +
      '<h3 style="margin:14px 0 6px">☁️ Meus backups</h3><button class="' + B + '" id="sb-listar">🔄 Ver a lista</button><div id="sb-lista" style="margin-top:6px"></div>' +
      '<h3 style="margin:14px 0 6px">♻️ Restaurador (qualquer backup)</h3><p class="peq mut" style="margin:0 0 6px">.zip da Replit ou de projeto, backup .json do AI Studio, do Mini SK, do jurídico, lista de receitas… Ele reconhece e mostra os arquivos de dentro.</p>' +
      '<button class="' + B + '" id="sb-rest">♻️ Abrir um backup</button><input type="file" id="sb-rf" hidden accept=".zip,.json,.txt,.md,application/zip,application/json">' +
      '<div id="sb-ver" style="margin-top:8px"></div></div>';
    const $ = (s) => el.querySelector(s), st = (t) => { $('#sb-st').textContent = t; };
    const pintaTk = () => { $('#sb-tk-st').textContent = cfg().token ? '✅ token guardado neste aparelho · repositório privado: ' + cfg().repo : 'Sem token: crie no github.com → Settings → Developer settings → Personal access tokens (Contents: Read and write). Nunca cole em chat.'; };
    pintaTk();
    $('#sb-tk-ok').onclick = () => { const v = $('#sb-tk').value.trim(); if (!v) return; const c = cfg(); c.token = v; salvarCfg(c); login = ''; $('#sb-tk').value = ''; pintaTk(); aviso('🔑 Token guardado neste aparelho.', 'ok'); };
    const mandar = async (fs) => {
      if (!fs.length) return;
      const total = fs.reduce((s, f) => s + f.size, 0);
      if (!confirm('Guardar ' + fs.length + ' arquivo(s) (' + tam(total) + ') no seu GitHub privado?')) return;
      try { const r = await guardar(fs, $('#sb-nome').value.trim() || (fs[0].webkitRelativePath || '').split('/')[0] || 'backup', o.app, st); st('✅ Guardado: ' + r.n + ' arquivo(s), ' + tam(r.tamanho) + (r.partes > 1 ? ' em ' + r.partes + ' partes' : '') + ' → ' + r.pasta + '. Agora pode apagar do aparelho.'); aviso('💾 Backup guardado na nuvem.', 'ok'); }
      catch (e) { st('❌ ' + e.message); aviso('💾 ' + e.message, 'erro'); }
    };
    $('#sb-arq').onclick = () => $('#sb-f').click(); $('#sb-pasta').onclick = () => $('#sb-fp').click();
    $('#sb-f').onchange = (e) => { const f = [...e.target.files]; e.target.value = ''; mandar(f); };
    $('#sb-fp').onchange = (e) => { const f = [...e.target.files]; e.target.value = ''; mandar(f); };
    $('#sb-listar').onclick = async () => {
      const l = $('#sb-lista'); l.textContent = '⏳…';
      try { const b = await listar(); l.innerHTML = b.length ? b.map((n) => '<div class="linha" style="gap:6px;padding:6px 0;border-bottom:1px solid var(--linha,#ccc)"><span class="cresce" style="word-break:break-all">' + esc(n.replace(/_/, ' · ')) + '</span><button class="' + B + ' mini" data-bk="' + esc(n) + '">👁 Abrir</button></div>').join('') : '<span class="peq mut">Ainda não tem backup guardado.</span>'; }
      catch (e) { l.textContent = '❌ ' + e.message; }
    };
    $('#sb-lista').onclick = async (e) => {
      const b = e.target.closest('[data-bk]'); if (!b) return;
      try { const r = await abrirBackup(b.dataset.bk, (t) => { $('#sb-ver').textContent = t; }); aberto = { titulo: '☁️ ' + b.dataset.bk, zipU8: r.zip, zip: await JSZip.loadAsync(r.zip), info: r.info }; aberto.lista = Object.keys(aberto.zip.files).filter((k) => !aberto.zip.files[k].dir).sort(); pintarAberto(); }
      catch (x) { $('#sb-ver').textContent = '❌ ' + x.message; }
    };
    $('#sb-rest').onclick = () => $('#sb-rf').click();
    $('#sb-rf').onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      $('#sb-ver').textContent = '♻️ reconhecendo…';
      try { const r = await reconhecer(f); aberto = Object.assign({ titulo: r.tipo + ' — ' + f.name }, r); if (r.textos) aberto.lista = Object.keys(r.textos).sort(); pintarAberto(); }
      catch (x) { $('#sb-ver').textContent = '❌ não consegui abrir: ' + x.message; }
    };
    function pintarAberto() {
      const a = aberto, n = (a.lista || []).length;
      $('#sb-ver').innerHTML = '<div class="cartao" style="margin:0"><b>' + esc(a.titulo) + '</b><div class="peq mut">' + n + ' arquivo(s)' + (a.info ? ' · guardado em ' + new Date(a.info.quando).toLocaleString('pt-BR') : '') + '</div>' +
        '<div class="linha" style="gap:6px;flex-wrap:wrap;margin:6px 0">' + (a.zipU8 ? '<button class="' + B + ' forte" data-x="tudo">⬇ Baixar tudo (.zip)</button>' : '') + (a.textos && n ? '<button class="' + B + ' forte" data-x="zipar">⬇ Baixar os ' + n + ' arquivos num .zip</button>' : '') + '<input type="search" id="sb-busca" placeholder="🔍 procurar arquivo" style="flex:1;min-width:150px"></div>' +
        (n ? '' : '<div class="peq">Não achei arquivos de dentro. ' + (a.json ? 'É um .json comum: ⬇ abaixo baixa ele arrumado.' : '') + '</div>') +
        (a.json && !n ? '<button class="' + B + '" data-x="json">⬇ Baixar o .json arrumado</button>' : '') +
        '<div id="sb-itens" style="max-height:50vh;overflow:auto;margin-top:6px"></div><div id="sb-prev"></div></div>';
      const pintaItens = () => {
        const q = ($('#sb-busca') || {}).value || '';
        $('#sb-itens').innerHTML = (a.lista || []).filter((k) => !q || k.toLowerCase().includes(q.toLowerCase())).slice(0, 800).map((k) => '<div class="linha" style="gap:6px;padding:4px 0;border-bottom:1px solid var(--linha,#ddd)"><code class="cresce" style="word-break:break-all;font-size:12.5px">' + esc(k) + '</code><button class="' + B + ' mini" data-ver="' + esc(k) + '">👁</button><button class="' + B + ' mini" data-bx="' + esc(k) + '">⬇</button></div>').join('');
      };
      pintaItens(); const bu = $('#sb-busca'); if (bu) bu.oninput = pintaItens;
    }
    const conteudo = async (k) => aberto.zip ? aberto.zip.file(k).async('uint8array') : new TextEncoder().encode(aberto.textos[k]);
    $('#sb-ver').onclick = async (e) => {
      const b = e.target.closest('[data-x],[data-ver],[data-bx]'); if (!b || !aberto) return;
      try {
        if (b.dataset.x === 'tudo') return baixar('backup-' + (aberto.info ? aberto.info.nome : 'nuvem') + '.zip', new Blob([aberto.zipU8], { type: 'application/zip' }), 'application/zip');
        if (b.dataset.x === 'zipar') { const z = new JSZip(); for (const k of aberto.lista) z.file(k, aberto.textos[k]); return baixar('restaurado.zip', await z.generateAsync({ type: 'blob' }), 'application/zip'); }
        if (b.dataset.x === 'json') return baixar('backup-arrumado.json', JSON.stringify(aberto.json, null, 2), 'application/json');
        const k = b.dataset.ver || b.dataset.bx, u8 = await conteudo(k);
        if (b.dataset.bx) return baixar(k.split('/').pop(), new Blob([u8]), '');
        const p = $('#sb-prev');
        if (/\.(png|jpe?g|gif|webp|svg)$/i.test(k)) { const u = URL.createObjectURL(new Blob([u8], { type: /svg$/i.test(k) ? 'image/svg+xml' : 'image/' + k.split('.').pop() })); p.innerHTML = '<h4>' + esc(k) + '</h4><img src="' + u + '" style="max-width:100%">'; return; }
        const t = new TextDecoder().decode(u8.subarray(0, 300000));
        p.innerHTML = '<h4 style="margin:10px 0 4px">' + esc(k) + '</h4>' + (/\.html?$/i.test(k) ? '<button class="' + B + ' mini" id="sb-abrir-html">▶ Abrir a página</button>' : '') + '<pre style="max-height:45vh;overflow:auto;white-space:pre-wrap;word-break:break-word;font:12px Consolas,monospace;background:var(--bg,#f4f4f4);padding:8px;border-radius:8px">' + esc(t) + '</pre>';
        const ah = p.querySelector('#sb-abrir-html'); if (ah) ah.onclick = () => { const w = window.open('', '_blank'); if (w) { w.document.write(t); w.document.close(); } else baixar(k.split('/').pop(), t, 'text/html'); };
        p.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (x) { aviso('♻️ ' + x.message, 'erro'); }
    };
  }
  G.SKBackup = { montar, guardar, listar, abrirBackup, reconhecer, arquivosDoJSON };
})(typeof window !== 'undefined' ? window : self);
