/* 15/12: 🌙/☀️ TROCAR COR — escuro (padrão) ou claro. Fica guardado neste aparelho. Só os dois temas simples. */
(function () {
  'use strict';
  const raiz = document.documentElement;
  const pintar = () => { const b = document.getElementById('bt-tema'); if (b) { const t = raiz.getAttribute('data-tema') || 'escuro'; b.textContent = t === 'escuro' ? '🌙' : '☀️'; b.title = t === 'escuro' ? 'Tema escuro (toque para o claro)' : 'Tema claro (toque para o escuro)'; } };
  function trocar() {
    const novo = (raiz.getAttribute('data-tema') || 'escuro') === 'escuro' ? 'claro' : 'escuro';
    raiz.setAttribute('data-tema', novo); try { localStorage.setItem('sk_tema', novo); } catch (e) {}
    pintar();
    // as ferramentas abertas (AI Studio etc.) seguem junto, se souberem
    document.querySelectorAll('iframe').forEach((f) => { try { f.contentDocument.documentElement.setAttribute('data-tema', novo); } catch (e) {} });
  }
  function ligar() { const b = document.getElementById('bt-tema'); if (b && !b._ok) { b._ok = 1; b.addEventListener('click', trocar); } pintar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
  window.J_tema = { trocar };
})();
