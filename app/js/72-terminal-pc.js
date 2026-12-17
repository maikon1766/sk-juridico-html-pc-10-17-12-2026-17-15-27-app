/* =========================================================================
   Assistente Jurídico — 72-terminal-pc.js (15/12)
   ⌨️ TERMINAL DO COMPUTADOR dentro do ⚡ Processar (sem AI Studio, sem Termux).
   Só aparece no programa do PC (SK-Juridico-PC.py → http://127.0.0.1:7720), que já liga o terminal.
   • 📤 manda o texto / os arquivos do processo para a pasta sk\processo do computador
   • 📜 receitas: ▶ Rodar de verdade no terminal (as prontas + as suas; 📋 colar; 💾 guardar/nuvem)
   • ↩ traz a saída do terminal de volta para o texto do Processar
   • 📂 botões para andar nas pastas sem digitar comando
   No celular/APK não aparece nada (nada de "ligue o Termux").
   ========================================================================= */
(function (J) {
  'use strict';
  // 16/12: funciona nos DOIS programas do PC: o .exe (igual o Caça-Bug, com o terminal dele) e o SK-Juridico-PC.py
  const PC = (() => { try { return window.miniskPC && miniskPC.portas && miniskPC.portas.terminal ? miniskPC : null; } catch (e) { return null; } })();
  const NOPC = !!PC || (location.hostname === '127.0.0.1' && location.port === '7720');
  try { const m = /skterm=([\w-]+)/i.exec(location.search); if (m) localStorage.setItem('sk_term_token', m[1]); } catch (e) {}
  const token = () => { try { return localStorage.getItem('sk_term_token') || ''; } catch (e) { return ''; } };
  const KR = 'ais:receitas';
  const lerMinhas = () => { try { const a = JSON.parse(localStorage.getItem(KR) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const gravarMinhas = (a) => { try { localStorage.setItem(KR, JSON.stringify(a)); try { window.SKReceitasGuardar && SKReceitasGuardar.auto(a); } catch (x) {} return true; } catch (e) { J.aviso('Não coube: use 💾 Guardar e apague umas velhas.', 'erro'); return false; } };
  const esc = J.esc;
  let ws = null, saida = '', info = { so: 'win32', casa: '', processo: '', receitas: '' }, card = null;
  const ligado = () => !!(ws && ws.readyState === 1);
  const win = () => (info.so || 'win32') === 'win32';
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

  const sep = () => (win() ? '\\' : '/');
  async function status() {
    if (PC) { info.so = PC.so || 'win32'; try { const r = await fetch('http://127.0.0.1:' + PC.portas.ponte + '/ping', { headers: { 'X-Codigo': PC.codigo || '' } }); const j = await r.json(); if (j.pasta) { info.base = j.pasta; info.processo = j.pasta + sep() + 'sk-processo'; info.receitas = j.pasta + sep() + 'sk-receitas'; } } catch (e) {} return; }
    try { const r = await fetch('/sk-status'); if (r.ok) Object.assign(info, await r.json()); } catch (e) {}
  }
  async function gravar(pasta, nome, dados) { // dados: string ou Uint8Array
    let b64;
    if (typeof dados === 'string') dados = new TextEncoder().encode(dados);
    { let s = ''; for (let i = 0; i < dados.length; i += 0x8000) s += String.fromCharCode.apply(null, dados.subarray(i, i + 0x8000)); b64 = btoa(s); }
    if (PC) {
      const r2 = await fetch('http://127.0.0.1:' + PC.portas.ponte + '/enviar', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Codigo': PC.codigo || '' }, body: JSON.stringify({ projeto: 'sk-' + pasta, arquivos: [{ p: nome, b64 }] }) });
      const j2 = await r2.json().catch(() => ({})); if (!r2.ok) throw new Error(j2.erro || ('não gravou (' + r2.status + ')'));
      if (!info.processo && j2.pasta) info[pasta] = j2.pasta;
      return (j2.pasta || '') + sep() + nome;
    }
    const r = await fetch('/pc/gravar', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-sk-token': token() }, body: JSON.stringify({ pasta, nome, b64 }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.erro || ('não gravou (' + r.status + ')'));
    return j.caminho;
  }

  // ───────── conexão ─────────
  function escrever(t) {
    t = String(t).replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/\r\n/g, '\n').replace(/\r/g, '').replace(/ ?SK-PC-TERMINAL os=\w+/, '');
    for (const ch of t) { if (ch === '\b') saida = saida.slice(0, -1); else saida += ch; }
    if (saida.length > 200000) saida = saida.slice(-150000);
    const o = card && card.querySelector('#tp-saida'); if (o) { o.textContent = saida; o.scrollTop = o.scrollHeight; }
  }
  function pintarStatus(t, ok) { const s = card && card.querySelector('#tp-st'); if (s) { s.textContent = t; s.style.color = ok ? 'var(--bom)' : 'var(--ruim)'; } }
  function conectar() {
    return new Promise((ok) => {
      try { ws && ws.close(); } catch (e) {}
      try { ws = new WebSocket('ws://127.0.0.1:' + (PC ? PC.portas.terminal : 7681) + '/ws', ['tty']); } catch (e) { pintarStatus('❌ terminal desligado — feche e abra o SK-Juridico-PC.py', false); return ok(false); }
      ws.binaryType = 'arraybuffer'; let resolvido = false;
      const fim = (v) => { if (!resolvido) { resolvido = true; ok(v); } };
      ws.onopen = () => { ws.send(JSON.stringify({ AuthToken: token(), columns: 120, rows: 30 })); if (PC) { pintarStatus('✅ ligado no computador', true); fim(true); } };
      ws.onmessage = (e) => {
        const u8 = new Uint8Array(e.data instanceof ArrayBuffer ? e.data : new TextEncoder().encode(e.data)); if (u8[0] !== 48) return;
        const tx = new TextDecoder().decode(u8.subarray(1));
        if (tx.includes('SK-TOKEN-ERRADO')) { pintarStatus('❌ o terminal é de outra vez: feche esta tela e abra o jurídico de novo pelo SK-Juridico-PC.py', false); return fim(false); }
        if (tx.includes('SK-PC-TERMINAL')) { const m = /os=(\w+)/.exec(tx); if (m) info.so = m[1]; pintarStatus('✅ ligado no computador', true); fim(true); }
        else if (PC && !resolvido) { pintarStatus('✅ ligado no computador', true); fim(true); }
        escrever(tx);
      };
      ws.onerror = () => { pintarStatus('❌ terminal desligado — feche e abra o SK-Juridico-PC.py', false); fim(false); };
      ws.onclose = () => { if (resolvido) pintarStatus('⚪ terminal desligou (🔌 para ligar de novo)', false); fim(false); };
      setTimeout(() => fim(ligado()), 3000);
    });
  }
  async function garantir() { if (ligado()) return true; return conectar(); }
  const mandar = (t) => { if (ligado()) ws.send('0' + t); };
  async function comando(linha) { if (!(await garantir())) throw new Error('o terminal do computador não ligou'); mandar(linha + '\r'); }

  // ───────── receitas ─────────
  const prontas = () => (window.AIS_RECEITAS_PRONTAS || []).map((r) => Object.assign({ pronta: 1 }, r));
  const tipoDe = (r) => (r.tipo || (/\.(\w+)$/.exec(r.nome || '') || [])[1] || 'py').toLowerCase();
  const nomeArq = (r) => { const t = tipoDe(r); const n = (/^#\s*arquivo:\s*(\S+)/m.exec(r.code || '') || [])[1] || String(r.nome || 'receita').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 50); return /\.\w+$/.test(n) ? n : n + '.' + ({ py: 'py', sh: 'sh', js: 'js', bat: 'bat', ps1: 'ps1' }[t] || 'py'); };
  function linhaRodar(t, cam) {
    const proc = info.processo ? (win() ? 'set "SK_PROCESSO=' + info.processo + '" & ' : 'export SK_PROCESSO="' + info.processo + '"; ') : '';
    if (!win()) return proc + (t === 'js' ? 'node' : t === 'sh' ? 'bash' : 'python3 -u') + ' "' + cam + '"';
    if (t === 'py') return proc + 'set "SKPY=python" & (where py >nul 2>nul && set "SKPY=py") & call %SKPY% -u "' + cam + '"';
    if (t === 'js') return proc + 'node "' + cam + '"';
    if (t === 'bat') return proc + 'call "' + cam + '"';
    if (t === 'ps1') return proc + 'powershell -NoProfile -ExecutionPolicy Bypass -File "' + cam + '"';
    if (t === 'sh') return proc + 'bash "' + cam + '"';
    return null;
  }
  const PERIGO = /\b(rm\s+-rf|rmtree|os\.remove|unlink|del\s+\/|rd\s+\/s|format\s+[a-z]:|Remove-Item)/i;
  async function rodarCodigo(code, tipo, nome) {
    const r = { code, tipo: tipo || 'py', nome: nome || 'codigo' };
    const t = tipoDe(r), arq = nomeArq(r);
    if (PERIGO.test(code) && !confirm('⚠️ Este script pode APAGAR coisas no computador.\n\nRodar ' + arq + ' mesmo assim?')) return;
    try {
      if (!(await garantir())) throw new Error('o terminal do computador não ligou');
      const cam = await gravar('receitas', arq, code.replace(/\r?\n/g, t === 'bat' ? '\r\n' : '\n'));
      const l = linhaRodar(t, cam); if (!l) throw new Error('este tipo de script não roda aqui');
      mandar(l + '\r');
      J.aviso('▶ ' + arq + ' rodando no terminal (aqui embaixo). Se travar: ⏹ Ctrl+C.', 'ok');
      const o = card && card.querySelector('#tp-saida'); if (o) o.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } catch (e) { J.aviso('⌨️ ' + e.message, 'erro'); }
  }
  function pintarReceitas() {
    const cx = card.querySelector('#tp-rc-lista'); if (!cx) return;
    const q = (card.querySelector('#tp-rc-busca').value || '').trim().toLowerCase();
    const M = lerMinhas().map((r, i) => Object.assign({ k: 'm' + i }, r)), P = prontas().map((r, i) => Object.assign({ k: 'p' + i }, r));
    const item = (r) => '<div class="item" style="display:block;padding:8px 10px"><b>' + esc(r.nome) + '</b> <span class="peq mut">' + esc(tipoDe(r)) + (r.pronta ? ' · ⭐ pronta' : ' · 📁 sua') + '</span>' + (r.desc ? '<div class="peq mut">' + esc(r.desc) + '</div>' : '') +
      '<div class="linha" style="margin-top:6px"><button class="bt mini forte" data-rc-rodar="' + r.k + '">▶ Rodar</button><button class="bt mini" data-rc-ver="' + r.k + '">👁 Ver</button>' + (r.pronta ? '' : '<button class="bt mini" data-rc-del="' + r.k + '">🗑</button>') + '</div></div>';
    const filtra = (l) => l.filter((r) => !q || (r.nome + ' ' + (r.desc || '')).toLowerCase().includes(q));
    const m = filtra(M), p = filtra(P);
    cx.innerHTML = '<div class="peq" style="margin:6px 0"><b>📁 Minhas (' + m.length + ')</b></div>' + (m.map(item).join('') || '<div class="peq mut">Nenhuma ainda: 📋 Colar ou ⬆ Arquivo.</div>') +
      '<div class="peq" style="margin:10px 0 6px"><b>⭐ Prontas (' + p.length + ')</b></div>' + p.map(item).join('');
  }
  const achar = (k) => k[0] === 'm' ? lerMinhas()[+k.slice(1)] : prontas()[+k.slice(1)];
  function trazerReceitas(lotes) {
    let tudo = [], ruins = [];
    for (const [t, n] of lotes) { try { const r = window.SKReceitasLer ? SKReceitasLer(t, n) : JSON.parse(t); if (r.length) tudo = tudo.concat(r); else ruins.push(n || 'texto colado'); } catch (x) { ruins.push((n || 'texto colado') + ': ' + x.message); } }
    if (!tudo.length) return J.aviso('Não achei receita' + (ruins.length ? ' em: ' + ruins.join(' · ') : '') + '.', 'erro');
    const j = window.SKReceitasJuntar ? SKReceitasJuntar(lerMinhas(), tudo) : { lista: lerMinhas().concat(tudo), novas: tudo.length, repetidas: 0 };
    if (gravarMinhas(j.lista)) J.aviso('📜 ' + j.novas + ' receita(s) nova(s)' + (j.repetidas ? ' · ' + j.repetidas + ' repetida(s) ficaram de fora' : '') + '.', 'ok');
    pintarReceitas();
  }

  // ───────── tela ─────────
  function montar() {
    const painel = document.getElementById('painel-processar'); if (!painel || document.getElementById('tp-card')) return;
    card = document.createElement('div'); card.className = 'cartao'; card.id = 'tp-card';
    card.innerHTML =
      '<div class="linha"><h2 class="cresce" style="margin:0">⌨️ Terminal do computador</h2><span class="peq" id="tp-st">ligando…</span><button class="bt mini" id="tp-ligar">🔌 Ligar</button></div>' +
      '<p class="peq mut" style="margin:6px 0">Roda de verdade no seu PC. A pasta do processo é <code id="tp-pasta">sk\\processo</code> (as receitas acham pelo SK_PROCESSO).</p>' +
      '<div class="linha"><button class="bt forte" id="tp-mandar-texto">📤 Mandar o texto de cima</button><button class="bt" id="tp-mandar-arq">📎 Mandar arquivos do processo</button><input type="file" id="tp-arqs" multiple hidden>' +
      '<button class="bt" id="tp-trazer">↩ Saída → texto de cima</button></div>' +
      '<div class="linha" style="margin-top:6px;flex-wrap:nowrap;overflow-x:auto" id="tp-nav">' + [['ls', '📂 O que tem aqui'], ['up', '⬆ Pasta de cima'], ['entrar', '📁 Entrar em…'], ['home', '🏠 Início'], ['down', '📥 Downloads'], ['proc', '⚖️ Processo'], ['abrir', '🗂 Abrir no Windows']].map(([k, n]) => '<button class="bt mini" data-nav="' + k + '" style="white-space:nowrap">' + n + '</button>').join('') + '</div>' +
      '<pre id="tp-saida" style="height:260px;overflow:auto;margin:8px 0 6px;padding:8px;background:#0b0f14;color:#d6e2f0;border-radius:8px;font:12px/1.45 Consolas,monospace;white-space:pre-wrap;word-break:break-word"></pre>' +
      '<div class="linha" style="flex-wrap:nowrap"><input id="tp-linha" class="cresce" style="font-family:Consolas,monospace" placeholder="comando (ex.: dir) e Enter" autocomplete="off" autocapitalize="off"><button class="bt mini forte" id="tp-rodar">▶</button><button class="bt mini" id="tp-ctrlc">⏹ Ctrl+C</button><button class="bt mini" id="tp-limpar">🧽</button></div>' +
      '<details id="tp-rc" style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">📜 Receitas (scripts prontos para rodar no PC)</summary>' +
      '<div class="linha" style="margin-top:6px"><button class="bt mini" id="tp-rc-colar">📋 Colar receita</button><button class="bt mini" id="tp-rc-arq">⬆ Arquivo</button><input type="file" id="tp-rc-f" multiple hidden accept=".json,.py,.sh,.js,.bat,.ps1,.txt,.md"><button class="bt mini" id="tp-rc-guardar">💾 Guardar / ☁️ Nuvem</button></div>' +
      '<div id="tp-rc-colar-cx"></div><div id="tp-rc-g" hidden style="margin:6px 0"></div>' +
      '<input id="tp-rc-busca" type="search" placeholder="🔍 Procurar receita" style="width:100%;margin-top:6px"><div id="tp-rc-lista"></div></details>';
    const saidaCx = document.getElementById('pr-saida');
    if (saidaCx && saidaCx.parentNode === painel) painel.insertBefore(card, saidaCx); else painel.appendChild(card);
    const $ = (s) => card.querySelector(s);
    $('#tp-ligar').onclick = () => conectar();
    $('#tp-limpar').onclick = () => { saida = ''; $('#tp-saida').textContent = ''; };
    $('#tp-ctrlc').onclick = () => mandar('\x03');
    const rodarLinha = () => { const l = $('#tp-linha').value; $('#tp-linha').value = ''; comando(l).catch((e) => J.aviso('⌨️ ' + e.message, 'erro')); };
    $('#tp-rodar').onclick = rodarLinha;
    $('#tp-linha').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); rodarLinha(); } });
    $('#tp-nav').onclick = (e) => {
      const b = e.target.closest('[data-nav]'); if (!b) return;
      const LS = win() ? 'dir /o:gn' : 'ls -la', k = b.dataset.nav;
      const ir = async (c) => { try { await comando(c); await pausa(350); mandar(LS + '\r'); } catch (x) { J.aviso('⌨️ ' + x.message, 'erro'); } };
      if (k === 'ls') comando(LS).catch(() => {});
      else if (k === 'up') ir('cd ..');
      else if (k === 'home') ir('cd ~');
      else if (k === 'down') ir('cd ~/Downloads');
      else if (k === 'proc') ir('cd "' + (info.processo || '~/sk/processo') + '"');
      else if (k === 'entrar') { const n = prompt('Nome da pasta (como aparece na lista):'); if (n && n.trim()) ir('cd "' + n.trim().replace(/"/g, '') + '"'); }
      else if (k === 'abrir') comando(win() ? 'start "" .' : 'xdg-open .').catch(() => {});
    };
    $('#tp-mandar-texto').onclick = async () => {
      const t = (document.getElementById('pr-texto') || {}).value || '';
      if (!t.trim()) return J.aviso('O texto de cima está vazio.', 'erro');
      try { const c = await gravar('processo', 'texto.txt', t); J.aviso('📤 Mandei: ' + c, 'ok'); escrever('\n📤 texto do processo → ' + c + '\n'); } catch (e) { J.aviso('📤 ' + e.message, 'erro'); }
    };
    $('#tp-mandar-arq').onclick = () => $('#tp-arqs').click();
    $('#tp-arqs').onchange = async (e) => {
      const fs = [...e.target.files]; e.target.value = ''; let n = 0;
      for (const f of fs) { try { const c = await gravar('processo', f.name, new Uint8Array(await f.arrayBuffer())); escrever('\n📎 ' + f.name + ' → ' + c + '\n'); n++; } catch (x) { J.aviso(f.name + ': ' + x.message, 'erro'); } }
      if (n) J.aviso('📎 ' + n + ' arquivo(s) na pasta do processo.', 'ok');
    };
    $('#tp-trazer').onclick = () => {
      const fim = saida.slice(-60000).trim(); if (!fim) return J.aviso('O terminal está vazio.', 'erro');
      const ta = document.getElementById('pr-texto'); if (!ta) return;
      ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + fim; ta.dispatchEvent(new Event('input')); ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
      J.aviso('↩ A saída do terminal foi para o texto de cima.', 'ok');
    };
    // receitas
    $('#tp-rc-busca').oninput = pintarReceitas;
    $('#tp-rc').addEventListener('toggle', () => { if ($('#tp-rc').open) pintarReceitas(); });
    $('#tp-rc-lista').onclick = (e) => {
      const b = e.target.closest('[data-rc-rodar],[data-rc-ver],[data-rc-del]'); if (!b) return;
      const k = b.dataset.rcRodar || b.dataset.rcVer || b.dataset.rcDel, r = achar(k); if (!r) return;
      if (b.dataset.rcRodar) return rodarCodigo(r.code, tipoDe(r), r.nome);
      if (b.dataset.rcVer) { const d = b.closest('.item'); const v = d.querySelector('pre'); if (v) return v.remove(); const p = document.createElement('pre'); p.style.cssText = 'max-height:260px;overflow:auto;font:12px Consolas,monospace;white-space:pre-wrap;background:var(--bg);padding:8px;border-radius:6px'; p.textContent = r.code; d.appendChild(p); return; }
      if (b.dataset.rcDel && confirm('Apagar a receita "' + r.nome + '"?')) { const a = lerMinhas(); a.splice(+k.slice(1), 1); gravarMinhas(a); pintarReceitas(); }
    };
    $('#tp-rc-arq').onclick = () => $('#tp-rc-f').click();
    $('#tp-rc-f').onchange = async (e) => { const l = []; for (const f of e.target.files) l.push([await f.text(), f.name]); e.target.value = ''; trazerReceitas(l); };
    $('#tp-rc-colar').onclick = () => {
      const c = $('#tp-rc-colar-cx'); if (c.innerHTML) { c.innerHTML = ''; return; }
      c.innerHTML = '<textarea id="tp-rc-t" style="min-height:110px;font-family:monospace;font-size:13px" placeholder="Cole aqui (JSON, ```python …``` ou o script)"></textarea><button class="bt forte" id="tp-rc-ok">⬆ Trazer o que colei</button>';
      $('#tp-rc-ok').onclick = () => { const t = $('#tp-rc-t').value; if (t.trim()) { trazerReceitas([[t, '']]); c.innerHTML = ''; } };
    };
    $('#tp-rc-guardar').onclick = () => {
      const g = $('#tp-rc-g'); g.hidden = !g.hidden;
      if (!g.hidden && !g.dataset.ok && window.SKReceitasGuardar) { g.dataset.ok = 1; SKReceitasGuardar.painel(g, { ler: async () => lerMinhas(), gravar: async (l) => gravarMinhas(l), toast: (t, k) => J.aviso(t, k === 'error' ? 'erro' : 'ok'), depois: pintarReceitas, classe: 'bt mini' }); }
    };
    fab();
    status().then(() => { if (info.processo) $('#tp-pasta').textContent = info.processo; });
    conectar();
  }

  // 🟢 BOTÃOZINHO FLUTUANTE (igual o do Caça-Bug): arrasta para onde quiser; tocar = o terminal aparece por cima de QUALQUER tela; tocar de novo = volta para o ⚡ Processar
  let lugar = null;
  function flutuar(sim) {
    if (!card) return;
    const b = document.getElementById('tp-fab');
    if (sim) {
      if (!lugar) { lugar = document.createComment('tp'); card.parentNode.insertBefore(lugar, card); }
      document.body.appendChild(card);
      card.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;max-height:72vh;overflow:auto;z-index:9000;margin:0;box-shadow:0 8px 30px rgba(0,0,0,.45)';
      if (b) b.textContent = '✖';
    } else {
      card.style.cssText = '';
      if (lugar && lugar.parentNode) { lugar.parentNode.insertBefore(card, lugar); }
      if (b) b.textContent = '⌨️';
    }
    card.dataset.flutua = sim ? '1' : '';
  }
  function fab() {
    if (document.getElementById('tp-fab')) return;
    const b = document.createElement('button'); b.id = 'tp-fab'; b.type = 'button'; b.textContent = '⌨️'; b.title = 'Terminal do computador (arraste para mudar de lugar)';
    let pos = null; try { pos = JSON.parse(localStorage.getItem('tp-fab') || 'null'); } catch (e) {}
    b.style.cssText = 'position:fixed;z-index:9001;width:52px;height:52px;border-radius:50%;border:2px solid var(--ouro);background:var(--tinta);color:#fff;font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.4);touch-action:none;cursor:grab;' + (pos ? 'left:' + pos.x + 'px;top:' + pos.y + 'px' : 'right:14px;bottom:90px');
    document.body.appendChild(b);
    let ini = null, mexeu = false;
    b.addEventListener('pointerdown', (e) => { ini = { x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop }; mexeu = false; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', (e) => {
      if (!ini) return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
      if (!mexeu && Math.abs(dx) + Math.abs(dy) < 6) return; mexeu = true;
      const x = Math.max(4, Math.min(innerWidth - 56, ini.l + dx)), y = Math.max(4, Math.min(innerHeight - 56, ini.t + dy));
      b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.right = 'auto'; b.style.bottom = 'auto';
    });
    b.addEventListener('pointerup', () => {
      if (!ini) return; ini = null;
      if (mexeu) { try { localStorage.setItem('tp-fab', JSON.stringify({ x: b.offsetLeft, y: b.offsetTop })); } catch (e) {} return; }
      flutuar(!(card && card.dataset.flutua));
    });
  }

  J.terminalPC = { disponivel: NOPC, rodarCodigo, comando, abrir() { if (card && card.dataset.flutua) return; J.abrirAba('processar'); setTimeout(() => { const c = document.getElementById('tp-card'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 150); } };
  if (!NOPC) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(montar, 50)); else setTimeout(montar, 50);
})(window.J);
