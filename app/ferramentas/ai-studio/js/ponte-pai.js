/* 🔗 Ponte com quem abriu o AI Studio (Caça-Bug, jurídico…) — 04/12
   Fala a mesma "língua" do Meu Chat: avisa {labChatPronto:true} quando abre e recebe
   {labMsg:{texto, juntar}} para pôr o texto na caixa. Também recebe {aisTexto:'...'}. */
(function () {
  'use strict';
  if (window.parent === window) return;
  function colar(texto, juntar) {
    const inp = document.getElementById('userInput'); if (!inp || !texto) return;
    inp.value = juntar && inp.value.trim() ? inp.value + '\n\n' + texto : texto;
    try { MODULE_UI.autoResize(inp); } catch (e) {}
    inp.focus();
    try { MODULE_UI.toast('📎 Texto chegou na caixa (~' + Math.ceil(texto.length / 4).toLocaleString('pt-BR') + ' tokens). Confira e toque em enviar.', 'success'); } catch (e) {}
  }
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.labMsg) colar(e.data.labMsg.texto, e.data.labMsg.juntar);
    else if (typeof e.data.aisTexto === 'string') colar(e.data.aisTexto, true);
    else if (typeof e.data.paraAIStudio === 'string') colar(e.data.paraAIStudio, true); // texto selecionado no jurídico (antes não chegava)
    else if (e.data.aisRodar && typeof e.data.aisRodar.codigo === 'string' && window.AIS_receitas) { // ⌨️ do Playground do jurídico
      const r = e.data.aisRodar; const tipo = { py: 'python', sh: 'bash', bat: 'bat', ps1: 'powershell', js: 'javascript' }[r.tipo] || r.tipo || 'bash';
      try { MODULE_UI.toast('⌨️ Chegou do Playground: ' + (r.nome || 'código') + '. Rodando…', 'success'); } catch (x) {}
      AIS_receitas.rodar(r.codigo, tipo, r.nome || 'codigo');
    }
  });
  const avisar = () => { try { window.parent.postMessage({ labChatPronto: true, aisPronto: true }, location.origin); } catch (e) {} };
  if (document.readyState === 'complete') avisar(); else window.addEventListener('load', avisar);
})();
