/* 📑 MD VIVO — AI Studio (17/12): o .md aparece arrumado (igual o Mini SK) e os blocos de comando
   ganham ⌨️ Terminal: aperta e vai para o terminal (PC ou Termux); Python roda mesmo sem terminal. */
(function () {
  'use strict';
  const ESC = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function mdHtml(md) {
    const blocos = []; let t = String(md || '').replace(/\r/g, '').replace(/```([\w+-]*)[^\n]*\n([\s\S]*?)```/g, (m, l, c) => { blocos.push([l, c.replace(/\n$/, '')]); return '\u0000' + (blocos.length - 1) + '\u0000'; });
    const inl = (x) => ESC(x).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    const out = []; let lista = null, tab = [];
    const fechar = () => { if (lista) { out.push('</' + lista + '>'); lista = null; } if (tab.length) { out.push('<table>' + tab.map((r, i) => '<tr>' + r.map((c) => (i ? '<td>' : '<th>') + inl(c.trim()) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table>'); tab = []; } };
    for (const l of t.split('\n')) {
      let m;
      if ((m = /^\u0000(\d+)\u0000$/.exec(l.trim()))) { fechar(); const [lg, c] = blocos[+m[1]]; const term = /^(bash|sh|shell|zsh|console|termux|cmd|bat|powershell|ps1|python|py)$/i.test(lg) || (!lg && /^\s*(pkg|pip|npm|cd|ls|python|node|git|curl|apt)\b/m.test(c)); out.push('<div class="bloco"><div class="bl-topo"><span>' + ESC(lg || 'código') + '</span><button onclick="navigator.clipboard&&navigator.clipboard.writeText(this.closest(\'.bloco\').querySelector(\'pre\').textContent)">📋</button>' + (term ? '<button onclick="parent.postMessage({pgTerminal:this.closest(\'.bloco\').querySelector(\'pre\').textContent,tipo:' + ESC(JSON.stringify(/^py/i.test(lg) ? 'py' : /^(bat|cmd)$/i.test(lg) ? 'bat' : /^(powershell|ps1)$/i.test(lg) ? 'ps1' : 'sh')) + '},\'*\')">⌨️ Terminal</button>' : '') + '</div><pre>' + ESC(c) + '</pre></div>'); continue; }
      if (/^\s*\|.*\|\s*$/.test(l)) { if (/^[\s|:-]+$/.test(l) && /-{3,}/.test(l)) continue; tab.push(l.trim().replace(/^\||\|$/g, '').split('|')); continue; }
      if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { fechar(); out.push('<h' + m[1].length + '>' + inl(m[2]) + '</h' + m[1].length + '>'); continue; }
      if ((m = /^\s*[-*+]\s+(.*)$/.exec(l))) { if (lista !== 'ul') { fechar(); out.push('<ul>'); lista = 'ul'; } out.push('<li>' + inl(m[1].replace(/^\[ \]\s*/, '☐ ').replace(/^\[x\]\s*/i, '☑ ')) + '</li>'); continue; }
      if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(l))) { if (lista !== 'ol') { fechar(); out.push('<ol>'); lista = 'ol'; } out.push('<li>' + inl(m[1]) + '</li>'); continue; }
      if ((m = /^>\s?(.*)$/.exec(l))) { fechar(); out.push('<blockquote>' + inl(m[1]) + '</blockquote>'); continue; }
      if (/^\s*(---|\*\*\*)\s*$/.test(l)) { fechar(); out.push('<hr>'); continue; }
      if (!l.trim()) { fechar(); continue; }
      fechar(); out.push('<p>' + inl(l) + '</p>');
    }
    fechar();
    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{overscroll-behavior:none}body{font:16px/1.6 system-ui,sans-serif;max-width:820px;margin:0 auto;padding:16px;color:#1f2328;background:#fff;overflow-wrap:anywhere}@media (prefers-color-scheme:dark){body{color:#e6edf3;background:#0d1117}.bloco{border-color:#30363d!important}pre,.bl-topo{background:#161b22!important}code{background:#161b22!important}th,td{border-color:#30363d!important}}h1,h2{border-bottom:1px solid #d0d7de;padding-bottom:4px}code{background:#f6f8fa;padding:1px 5px;border-radius:5px}.bloco{border:1px solid #d0d7de;border-radius:8px;margin:10px 0;overflow:hidden}.bl-topo{display:flex;gap:6px;align-items:center;background:#f6f8fa;padding:4px 8px;font-size:12px}.bl-topo span{flex:1;opacity:.7}.bl-topo button{font-size:13px;padding:4px 8px;border-radius:6px;border:1px solid #8885;background:transparent;color:inherit}pre{margin:0;padding:10px;background:#f6f8fa;overflow:auto;font-size:13px}table{border-collapse:collapse;margin:8px 0}th,td{border:1px solid #d0d7de;padding:4px 8px}blockquote{border-left:4px solid #8886;margin:6px 0;padding:2px 12px;opacity:.85}</style></head><body>' + out.join('\n') + '</body></html>';
  }
  window.AIS_mdHtml = mdHtml;
  // ⌨️ comando → terminal
  async function terminal(codigo, tipo) {
    codigo = String(codigo || '').replace(/\r/g, ''); if (!codigo.trim()) return;
    const toast = (t, k) => { try { MODULE_UI.toast(t, k || 'info'); } catch (e) {} };
    if ((tipo || '') === 'py' && window.AIS_receitas) return AIS_receitas.rodar(codigo, 'py', 'manual.py');
    const X = window.PC_EXTRAS;
    if (X && X.acharTerminalPC) { try { await X.acharTerminalPC(); } catch (e) {} }
    let ok = X && X._ligado && X._ligado();
    if (!ok && X && X.sondar && (await X.sondar())) { if (!document.getElementById('pcTerm')) X.abrirTerminal(); for (let i = 0; i < 24 && !(X._ligado && X._ligado()); i++) await new Promise((r) => setTimeout(r, 250)); ok = X._ligado && X._ligado(); }
    if (!ok) { try { await navigator.clipboard.writeText(codigo); } catch (e) {} return toast('📋 Copiei o comando. Sem terminal ligado aqui (no PC: abra pelo programa; no celular: Termux).', 'warning'); }
    if (!document.getElementById('pcTerm')) X.abrirTerminal();
    const linhas = codigo.split('\n').map((l) => l.trim()).filter((l) => l && !/^(#|\/\/|rem\s)/i.test(l));
    for (const l of linhas) { X._mandar(l + '\r'); await new Promise((r) => setTimeout(r, 350)); }
    toast('⌨️ Mandei ' + linhas.length + ' linha(s) para o terminal.', 'success');
  }
  window.AIS_terminalCodigo = terminal;
  addEventListener('message', (e) => { const d = e.data || {}; if (typeof d.pgTerminal === 'string') terminal(d.pgTerminal, d.tipo); });
})();
