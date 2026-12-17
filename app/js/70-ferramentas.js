/* =========================================================================
   Assistente Jurídico — 70-ferramentas.js
   🧰 As ferramentas que já funcionam, cada uma no seu arquivo (ferramentas/),
   abertas aqui dentro. Ficam "vivas": trocar de aba não apaga o que estava
   sendo feito nelas.
   ========================================================================= */
(function (J) {
  'use strict';
  // 30/11: tudo junto, mas separado por assunto (para não se perder)
  // 02/12: o jurídico ficou só com o jurídico. Código, laboratório, Caça-Bug, navegador, estúdio e banco+chat
  // foram para o pacote separado "Laboratório SK" (nada foi apagado).
  const GRUPOS_F = [
    ['⚖️ Trabalho jurídico', ['comunicacoes', 'datajud', 'calculadora', 'conversor', 'limpador', 'perito', 'transcrever', 'montador-padroes', 'montador', 'extrator', 'extrator-fundo', 'colador']],
    ['🤖 IA', ['meuchat', 'aistudio', 'testar-ia', 'extrator-regras']],
    ['🔁 Converter e mapear projeto', ['umporum', 'mapa-rotas', 'leitor-md']],
    ['🔑 Banco e chaves', ['banco', 'chaves', 'token-pdpj']],
    ['🎬 Histórias e navegador', ['historias', 'navegador']],
    ['🧰 Outras', '*'],
  ];
  const LISTA = [
    { id: 'historias', arq: 'estudio-historias/index.html', nome: '🎬 Estúdio de Histórias', d: 'O contador de histórias: monta a história, a voz (Francisco ou a sua voz clonada) e o vídeo. Usa a chave de IA do jurídico.' },
    { id: 'navegador', arq: 'navegador-sk/index.html', nome: '🧭 Navegador', d: 'Abre páginas aqui dentro, guarda os seus links e puxa o texto de uma página.' },
    { id: 'meuchat', arq: 'meu-chat/index.html', nome: '💬 Meu Chat (chat principal)', d: 'O chat principal: ☁️ repositório, ⌨️ terminal no chat, 🧰 kits (servir, juntar, dividir, voz, Ollama), ✂️ dividir/juntar texto, 🧪 playground, 🌓 claro/escuro. Nada vai escondido para a IA.' },
    { id: 'aistudio', arq: 'ai-studio/index.html', nome: '⚡ AI Studio (chat econômico)', d: 'Chat econômico com as suas chaves, 📜 receitas que rodam no PC e no celular (💾 guardar/☁️ nuvem), ⚖️ Modo Jurídico e terminal. Nada vai escondido para a IA.' },
    { id: 'testar-ia', arq: 'testar-ia.html', nome: '🔌 Testar chave de IA (Monica e outras)', d: 'Descobre por que uma chave não funciona: chave errada, sem crédito, modelo que não existe ou o navegador bloqueando (CORS). Faz 3 testes e diz o motivo em português. A chave não é guardada.' },
    { id: 'transcrever', arq: 'transcrever.html', nome: '🎙 Transcrever Áudio (WhatsApp)', d: 'Áudios do WhatsApp viram texto LITERAL com o tempo de cada trecho, para usar como prova. Junta a ficha do arquivo (tamanho, duração, data e a impressão digital SHA-256). Baixa em Word.' },
    { id: 'banco', arq: 'banco-neon.html', nome: '🗄 Banco de Dados (Neon/Supabase/Replit)', d: 'Cole o endereço do Neon: veja as tabelas e o que tem dentro, baixe tudo (backup) e crie tabelas. Comando que apaga pede CONFIRMO.' },
    { id: 'chaves', arq: 'gerenciador-chaves.html', nome: '🔑 Gerenciador de Chaves', d: 'Guarde as suas chaves (Gemini, Groq, Monica, Perplexity, Neon…) só neste aparelho, com senha se quiser. Teste se a chave funciona, copie e baixe (JSON, Markdown, HTML).' },
    { id: 'token-pdpj', arq: 'token-pdpj.html', nome: '🔐 Consulta PDPJ (chave PEM)', d: 'Igual à Replit: a chave PEM vira o token e consulta o Domicílio Eletrônico (conexão, comunicações, representados, habilitação, pessoa). No PC a consulta passa pelo programa (internet do Brasil, sem bloqueio).' },
    { id: 'extrator-regras', arq: 'extrator-regras.html', nome: '🧩 Extrator de Regras', d: 'Jogue os arquivos do jurídico antigo (.zip, .ts, .tsx, backups .json, .docx, .txt): eu acho as regras, os prompts e os modelos de peça, faço um índice, a IA resume, e um toque leva para 📏 Regras, ⭐ Ações, 🧠 Memória ou 📄 Modelos.' },
    { id: 'calculadora', arq: 'calculadora-sentenca.html', nome: '🧮 Calculadora da Sentença (completa)', d: 'Mês a mês pela sentença: tabela oficial do TJMG embutida (ou colada de qualquer jeito, até do Cálculo Jurídico), qualquer série do Banco Central (ao ano ou ao mês), capitalização anual, os 4 modelos de honorários e os recursais. Parecer com resumo, fontes, links e análise do cálculo da outra parte.' },
    { id: 'montador-padroes', arq: 'montador-padroes.html', nome: '🧩 Montador de Padrões (igual ao Cálculo Jurídico)', d: 'O texto entra bagunçado (PDF, Excel, CNIS, tabela de índices…): eu acho os padrões sozinho (mês/ano + valor, data + número…), você toca no padrão e diz o que é cada coluna, e eu transformo (planilha, Banco Central, JSON). Guarde como modelo e use de novo com um toque. Sem regex.' },
    { id: 'montador', arq: 'montador.html', nome: '🧩 Montador Universal (+ 🤖 regra com IA)', d: 'Abre qualquer arquivo (PDF, Excel, CSV, JSON, texto), você cria as regras tocando nas linhas e baixa no formato que quiser. 🤖 A IA escreve a regra uma vez; depois ele aplica sozinho, sem gastar IA. Guarda modelos.' },
    { id: 'datajud', arq: 'datajud.html', nome: '📡 Processos (DataJud/CNJ) e 🔎 Jurisprudência na fonte', d: 'Digite o número do processo e veja as movimentações direto do CNJ (grátis). ⭐ Acompanhe vários e toque em "Ver novidades" para saber o que mudou. E pesquise jurisprudência abrindo a busca OFICIAL do STJ, STF, TJMG e CNJ com os seus termos.' },
    { id: 'conversor', arq: 'conversor-indices.html', nome: '📈 Conversor de Índices → Bacen', d: 'Qualquer tabela de índices (TJMG, IBGE, PDF, Excel, Cálculo Jurídico) sai no formato do Banco Central: data;valor, mês a mês. Com memória de cálculo para conferir um valor.' },
    { id: 'perito', arq: 'perito.html', nome: '🔬 Perito de Metadados', d: 'Perícia em PDF/foto: autor, datas, programas, sinais de montagem. Gera relatório de apoio com resumo em palavras simples, em Word ou PDF.' },
    { id: 'comunicacoes', arq: 'comunicacoes.html', nome: '📬 Comunicações (DJEN) + 🤖 Robô de prazos', d: '🤖 Acha sessão virtual, calcula o prazo de sustentação oral e prepara o aviso ao cliente (e-mail/WhatsApp). Intimações e publicações do Diário de Justiça Eletrônico Nacional.' },
    { id: 'limpador', arq: 'limpador.html', nome: '🧹 Limpador de Processos', d: 'NOVO 10/12: 🧩 Montador de regras (perfis, ⭐ nunca tirar, 🔁 repetidos, 🎣 capturar, 🤖 regras pela IA). Não apaga mais o texto todo (sai só o pedaço), 🎚 nível, 🗑 ver o que saiu, 🎯 ficar só com as decisões. Tira a sujeira do PDF do processo (assinaturas, rodapé do PJe, links…). NOVO: 📑 índice das peças (sentença, acórdão, decisão, petição…) — deixe só as decisões e até o Ollama dá conta de processo enorme; ✍️ cria a regra a partir de uma linha de exemplo, sem saber regex. Depois divide em partes e resume com IA grátis.' },
    { id: 'extrator', arq: 'extrator.html', nome: '🌐 Extrator de Sites', d: 'Cole o endereço de uma página pública e puxe o texto inteiro (ex.: uma decisão publicada).' },
    { id: 'extrator-fundo', arq: 'extrator-juridico.html', nome: '🔍 Extrator Jurídico (pesquisa a fundo)', d: 'O seu extrator da Replit: cole o endereço de um site (cálculo, INSS, tribunal) e ele puxa a página e até 5 subpáginas, os scripts de cálculo, as fórmulas e as APIs. A 🤖 Jasmim usa as MESMAS chaves do 💬 Meu Chat e da ⚙️ Config (reconhece sozinho, lista os modelos, troca de chave quando uma acaba). Tenta 6 caminhos em cascata. 📝 Manda o texto ou o relatório como rascunho para o ⚡ Processar.' },
    { id: 'colador', arq: 'colador.html', nome: '🔗 Colador de Links', d: 'Seus links e os dos tribunais (TJMG, TRF6, STJ, Meu INSS…) num lugar só. Também guarda códigos.' },
    { id: 'umporum', arq: 'um-por-um.html', nome: '🔁 Um por Um (transformar o projeto)', d: 'Joga o projeto (.zip ou pasta): ele reconhece os arquivos, mostra a prévia, e converte arquivo por arquivo com a IA econômica.' },
    { id: 'mapa-rotas', arq: 'mapa-rotas.html', nome: '🧭 Caçador de Rotas', d: 'Joga os manuais/mapas .md: ele tira as rotas de API em ordem, para corrigir uma por uma.' },
    { id: 'leitor-md', arq: 'leitor-md.html', nome: '📑 Leitor MD (md vira página)', d: 'Abre o .md como página bonita. Comando no texto tem o botão ⌨️ que manda direto para o terminal.' },
  ];
  let painel, quadro;
  const vivos = new Map();

  function montar(el) {
    painel = el;
    el.innerHTML = '<h2>🧰 Ferramentas</h2><p class="peq mut">Abrem aqui dentro, em tela cheia. Toque em ← Voltar para voltar ao Assistente — a ferramenta continua aberta do jeito que você deixou.</p>' +
      '<h3 style="margin:10px 0 6px">⭐ Meus códigos</h3><p class="peq mut">Coloque aqui os seus códigos pequenos (.html) que já funcionam. Com a conta no Neon (e-mail e senha), eles ficam <b>na nuvem</b> e abrem em qualquer aparelho. Sem conta, ficam neste aparelho.</p>' +
      '<div class="grade" id="fr-meus"></div><p><label class="bt">➕ Adicionar meus códigos (.html, .tsx, .md, .zip)<input type="file" id="fr-add" accept=".html,.htm,.tsx,.jsx,.md,.markdown,.zip" multiple hidden></label></p>' +
      '<h3 style="margin:14px 0 6px">🧰 Ferramentas do jurídico</h3>' +
      GRUPOS_F.map(([tit, ids]) => { const l = ids === '*' ? LISTA.filter((f) => !GRUPOS_F.some(([, i]) => Array.isArray(i) && i.includes(f.id))) : LISTA.filter((f) => ids.includes(f.id)); return l.length ? '<h3 class="ferr-grupo" style="margin:14px 0 6px">' + tit + '</h3><div class="grade">' + l.map((f) => '<button class="ferr" data-f="' + f.id + '"><b>' + f.nome + '</b><span>' + f.d + '</span></button>').join('') + '</div>' : ''; }).join('') +
      '<div class="caixa" style="margin-top:14px">A chave do Gemini que você colocou em ⚙️ Config já vai junto para o 🧹 Limpador.</div>';
    quadro = document.createElement('div'); quadro.className = 'quadro-ferr'; quadro.hidden = true;
    quadro.innerHTML = '<div class="barra"><button class="bt mini" id="fr-voltar">← Voltar</button><b id="fr-nome"></b><button class="bt mini" id="fr-mandar" title="Mandar arquivo para esta ferramenta">📥 Mandar arquivo</button><input type="file" id="fr-mandar-arq" multiple hidden><button class="bt mini" id="fr-recarregar" title="Recarregar">⟳</button><button class="bt mini" id="fr-fora" title="Abrir fora">↗</button></div>';
    document.body.appendChild(quadro);
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tirar-meu]'); if (t) { e.stopPropagation(); if (confirm('Tirar "' + t.dataset.nome + '" da lista? (o seu arquivo original não é apagado)')) meus.tirar(t.dataset.tirarMeu).then(pintarMeus); return; }
      const m = e.target.closest('[data-meu]'); if (m) { abrirMeu(m.dataset.meu); return; }
      const b = e.target.closest('[data-f]'); if (b) abrir(b.dataset.f);
    });
    J.$('#fr-add').onchange = async (e) => {
      for (const f of [...e.target.files]) { try { await meus.guardar({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: f.name.replace(/\.(html?|tsx|jsx|md|markdown|zip)$/i, ''), html: await paraHTML(f), criado: Date.now() }); } catch (er) { J.aviso(f.name + ': ' + er.message, 'erro'); } }
      e.target.value = ''; pintarMeus(); J.aviso('⭐ Guardado em Meus códigos.', 'ok');
    };
    pintarMeus(); if (J.on) J.on('nuvem', () => setTimeout(pintarMeus, 300));
    J.$('#fr-voltar').onclick = () => { quadro.hidden = true; document.body.style.overflow = ''; };
    // 📥 17/12-AO: qualquer ferramenta RECEBE arquivo (Montador, Limpador, AI Studio…): o arquivo entra no campo dela
    J.$('#fr-mandar').onclick = () => J.$('#fr-mandar-arq').click();
    J.$('#fr-mandar-arq').onchange = async (e) => {
      const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return;
      const f = vivos.get(quadro.dataset.atual); if (!f) return;
      try { const r = injetar(f, fs); J.aviso(r ? '📥 ' + fs.length + ' arquivo(s) entregue(s) a esta ferramenta.' : '⚠ Esta ferramenta não tem lugar para receber arquivo.', r ? 'ok' : 'aviso', 5000); } catch (er) { J.aviso('📥 ' + er.message, 'erro'); }
    };
    J.$('#fr-recarregar').onclick = () => { const f = vivos.get(quadro.dataset.atual); if (f) { if (f.srcdoc) f.srcdoc = f.srcdoc; else f.src = f.src; } };
    J.$('#fr-fora').onclick = async () => { const a = quadro.dataset.atual || ''; if (a.startsWith('meu:')) { const m = await meus.pegar(a.slice(4)); if (m) window.open(URL.createObjectURL(new Blob([m.html], { type: 'text/html;charset=utf-8' })), '_blank'); return; } const it = LISTA.find((x) => x.id === a); if (it) window.open('ferramentas/' + it.arq, '_blank'); };
  }
  // ⭐ 26/11: MEUS CÓDIGOS — os códigos pequenos do Maikon, guardados no aparelho (IndexedDB) e abertos aqui dentro
  const meus = (() => {
    const abre = () => new Promise((ok, erro) => { const r = indexedDB.open('sk-meus-codigos', 1); r.onupgradeneeded = () => r.result.createObjectStore('codigos', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
    const tx = async (modo, fn) => { const db = await abre(); return new Promise((ok, erro) => { const t = db.transaction('codigos', modo), st = t.objectStore('codigos'); const r = fn(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => erro(t.error); }); };
    const local = { todos: () => tx('readonly', (st) => st.getAll()), guardar: (o) => tx('readwrite', (st) => st.put(o)), tirar: (id) => tx('readwrite', (st) => st.delete(id)), pegar: (id) => tx('readonly', (st) => st.get(id)) };
    // 🐘 26/11-E: entrou com a conta no Neon → os seus códigos ficam NA NUVEM (tabela jur_ferramentas): abre em qualquer aparelho
    const nuvem = () => !!(J.conta && J.conta.ativa() && J.conta.sessao());
    return {
      async todos() { if (!nuvem()) return local.todos(); const l = await J.conta.lista('ferramentas'); const aqui = await local.todos().catch(() => []); for (const m of aqui) { if (!l.some((x) => x.id === m.id)) { try { await J.conta.grava('ferramentas', [{ id: m.id, dados: m, atualizado: m.criado || Date.now() }]); l.push(m); await local.tirar(m.id); } catch (e) { l.push(m); } } } return l; },
      async guardar(o) { if (!nuvem()) return local.guardar(o); await J.conta.grava('ferramentas', [{ id: o.id, dados: o, atualizado: Date.now() }]); },
      async tirar(id) { if (!nuvem()) return local.tirar(id); await J.conta.grava('ferramentas', [{ id, apagado: true, atualizado: Date.now() }]); await local.tirar(id).catch(() => {}); },
      async pegar(id) { if (!nuvem()) return local.pegar(id); return (await J.conta.pega('ferramentas', id)) || (await local.pegar(id).catch(() => null)); },
    };
  })();
  // 15/12: ⭐ também aceita .tsx/.jsx (React), .md (vira página) e .zip de projeto (vira UMA página que roda) — sem banco de dados
  async function paraHTML(f) {
    const n = f.name.toLowerCase(), P = window.PlaygroundReplit;
    if (/\.(md|markdown)$/.test(n)) { if (!P || !P.mdHtml) throw new Error('o leitor de markdown não carregou'); return P.mdHtml(lerTexto(await f.arrayBuffer())); }
    if (/\.(tsx|jsx)$/.test(n)) { if (!P || !P.reactHtml) throw new Error('o motor React não carregou'); return await P.reactHtml(lerTexto(await f.arrayBuffer())); }
    if (/\.zip$/.test(n)) {
      if (!window.JSZip || !window.AIS_previaViva) throw new Error('falta o leitor de .zip ou o motor de prévia');
      const z = await JSZip.loadAsync(await f.arrayBuffer()), arqs = [];
      for (const [p, en] of Object.entries(z.files)) if (!en.dir && !/(^|\/)(node_modules|\.git|dist|build)\//.test(p)) arqs.push({ p, u8: await en.async('uint8array') });
      const raiz = arqs.length && arqs.every((a) => a.p.split('/')[0] === arqs[0].p.split('/')[0] && a.p.includes('/')) ? arqs[0].p.split('/')[0] + '/' : '';
      arqs.forEach((a) => { a.p = a.p.slice(raiz.length); });
      const idx = (arqs.find((a) => /^index\.html?$/i.test(a.p)) || arqs.find((a) => /(^|\/)index\.html?$/i.test(a.p)) || arqs.find((a) => /\.html?$/i.test(a.p)) || {}).p;
      if (!idx) throw new Error('o .zip não tem nenhum .html para abrir');
      const r = await window.AIS_previaViva(arqs, idx); if (r.avisos && r.avisos.length) J.aviso('⚠ ' + f.name + ': ' + r.avisos.slice(0, 3).join(' · '), 'aviso', 8000);
      return r.html;
    }
    return lerTexto(await f.arrayBuffer());
  }
  function lerTexto(buf) { let b = new Uint8Array(buf); if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) b = b.subarray(3); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1252').decode(b); } }
  async function pintarMeus() {
    const caixa = J.$('#fr-meus'); if (!caixa) return;
    let l = []; try { l = (await meus.todos()) || []; } catch (e) {}
    l.sort((a, b) => a.nome.localeCompare(b.nome));
    caixa.innerHTML = l.length ? l.map((m) => '<div class="ferr" style="position:relative" data-meu="' + J.esc(m.id) + '" role="button" tabindex="0"><b>⭐ ' + J.esc(m.nome) + '</b><span>' + Math.round(m.html.length / 1024) + ' KB · guardado em ' + new Date(m.criado).toLocaleDateString('pt-BR') + ((J.conta && J.conta.sessao()) ? ' · ☁️ na nuvem' : ' · 📱 neste aparelho') + '</span><button class="bt mini" style="position:absolute;top:6px;right:6px" data-tirar-meu="' + J.esc(m.id) + '" data-nome="' + J.esc(m.nome) + '" title="Tirar da lista">✖</button></div>').join('') : '<p class="peq mut">Nenhum ainda.</p>';
  }
  async function abrirMeu(id) {
    const m = await meus.pegar(id); if (!m) return;
    const chave = 'meu:' + id;
    quadro.dataset.atual = chave; J.$('#fr-nome').textContent = '⭐ ' + m.nome;
    vivos.forEach((f, k) => (f.hidden = k !== chave));
    if (!vivos.has(chave)) {
      const f = document.createElement('iframe'); f.title = m.nome;
      f.setAttribute('allow', 'clipboard-read; clipboard-write; microphone; camera; fullscreen; autoplay; screen-wake-lock; web-share');
      f.srcdoc = m.html; quadro.appendChild(f); vivos.set(chave, f);
    }
    quadro.hidden = false; document.body.style.overflow = 'hidden';
  }
  function injetar(f, fs) {
    const w = f.contentWindow, d = w && w.document; if (!d) throw new Error('a ferramenta ainda está abrindo, tente de novo');
    if (w.__hub && typeof w.__hub.abrir === 'function') { fs.forEach((x) => w.__hub.abrir(x)); return true; }
    const ext = (fs[0].name.split('.').pop() || '').toLowerCase();
    const nota = (i) => { let p = 0; const a = (i.accept || '').toLowerCase(); if (i.webkitdirectory) p -= 5; if (!a || a.includes('*')) p += 1; if (a.includes('.' + ext)) p += 5; if (ext === 'zip' && a.includes('zip')) p += 3; if (i.multiple && fs.length > 1) p += 1; if (i.offsetParent || i.closest('label')) p += 1; return p; };
    const ins = [...d.querySelectorAll('input[type=file]')].sort((a, b) => nota(b) - nota(a));
    if (ins.length) {
      const i = ins[0], dt = new w.DataTransfer(); (i.multiple ? fs : fs.slice(0, 1)).forEach((x) => dt.items.add(x));
      i.files = dt.files; i.dispatchEvent(new w.Event('input', { bubbles: true })); i.dispatchEvent(new w.Event('change', { bubbles: true })); return true;
    }
    const alvo = d.querySelector('[class*=drop],[id*=drop],[class*=solta],[id*=solta],[class*=arrast],[id*=arrast]');
    if (alvo) { const dt = new w.DataTransfer(); fs.forEach((x) => dt.items.add(x)); alvo.dispatchEvent(new w.DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); return true; }
    return false;
  }
  // ⌨️ 17/12-AO: o botão ⌨️ Terminal de qualquer ferramenta (Leitor MD, Caçador…) manda o comando para o terminal
  window.addEventListener('message', (e) => {
    const d = e.data; if (!d || typeof d !== 'object') return;
    const cod = typeof d.cbTerminal === 'string' ? d.cbTerminal : typeof d.pgTerminal === 'string' ? d.pgTerminal : null; if (cod == null) return;
    if (![...vivos.values()].some((f) => f.contentWindow === e.source)) return;
    paraTerminal(cod, d.tipo);
  });
  async function paraTerminal(codigo, tipo) {
    if (!codigo || !codigo.trim()) return;
    const T = J.terminalPC, py = tipo === 'py' || /^\s*(import|from|def|print)\b/m.test(codigo);
    if (T && T.disponivel) {
      quadro.hidden = true; document.body.style.overflow = ''; T.abrir();
      if (py || tipo === 'bat' || tipo === 'ps1') return T.rodarCodigo(codigo, py ? 'py' : tipo, 'ferramenta');
      try { for (const l of codigo.split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !/^(#|\/\/|rem\s)/i.test(x))) await T.comando(l); J.aviso('⌨️ Mandei para o terminal.', 'ok'); } catch (er) { J.aviso('⌨️ ' + er.message, 'erro'); }
      return;
    }
    abrir('aistudio');
    setTimeout(() => { const f = vivos.get('aistudio'); try { f && f.contentWindow.postMessage({ aisRodar: { codigo, tipo: py ? 'py' : (tipo || 'sh'), nome: 'ferramenta' } }, '*'); } catch (er) {} }, 1800);
  }
  function passarChave() {
    const c = J.ia.cfg(); if (!c.chave) return;
    try { const k = 'limpador:chaves'; const ch = JSON.parse(localStorage.getItem(k) || '{}'); if (!ch.gemini) { ch.gemini = c.chave; localStorage.setItem(k, JSON.stringify(ch)); } } catch {}
    // o Estúdio de Histórias já começa com a chave do Gemini do jurídico (se ele ainda não tiver uma)
    try { if (!localStorage.getItem('historias:ia')) localStorage.setItem('historias:ia', JSON.stringify({ prov: 'gemini', chave: c.chave, modelo: '', url: '' })); } catch {}
  }
  // 09/12: a ferramenta vem de um .js (js/lib/ferr/) e abre por srcdoc — funciona em qualquer lugar (PWA, APK, arquivo).
  // Se o .js não vier, abre do jeito antigo (src).
  const KIT = '<script>try{if(!window.miniskPC&&parent.miniskPC)window.miniskPC=parent.miniskPC}catch(e){}<\/script><script>(function(){var H;try{H=parent.J}catch(e){}if(!H)return;var bx=function(n,b){try{if(H.baixar)return H.baixar(n,b);}catch(e){}var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);K.call(a);a.remove();};' +
    'var G={},C=URL.createObjectURL;URL.createObjectURL=function(o){var u=C.apply(URL,arguments);try{if(o&&typeof o.size==="number")G[u]=o;}catch(e){}return u;};' +
    'var K=HTMLAnchorElement.prototype.click;function tenta(a){var h=a.href||"";if(!a.hasAttribute("download")||!G[h]||!H.baixar)return false;bx(a.getAttribute("download")||"arquivo",G[h]);return true;}' +
    'HTMLAnchorElement.prototype.click=function(){if(tenta(this))return;return K.apply(this,arguments);};' +
    'document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[download]");if(a&&tenta(a)){e.preventDefault();e.stopPropagation();}},true);})();<\/script>';
  function carregarJS(f, arq) {
    const chave = arq.replace('/index.html', '').replace(/[^\w-]+/g, '_');
    const por = () => {
      const h = window.J_FERR && window.J_FERR[arq];
      if (!h) { f.src = 'ferramentas/' + arq; return; }
      const pasta = 'ferramentas/' + (arq.includes('/') ? arq.slice(0, arq.lastIndexOf('/') + 1) : '');
      const extra = '<base href="' + pasta + '">' + KIT;
      const i = h.search(/<head[^>]*>/i);
      f.srcdoc = i < 0 ? extra + h : h.slice(0, h.indexOf('>', i) + 1) + extra + h.slice(h.indexOf('>', i) + 1);
    };
    if (window.J_FERR && window.J_FERR[arq]) return por();
    const s = document.createElement('script'); s.src = 'js/lib/ferr/' + chave + '.js'; s.onload = por; s.onerror = por; document.head.appendChild(s);
  }
  function abrir(id) {
    const it = LISTA.find((x) => x.id === id); if (!it) return;
    passarChave();
    quadro.dataset.atual = id; J.$('#fr-nome').textContent = it.nome;
    vivos.forEach((f, k) => (f.hidden = k !== id));
    if (!vivos.has(id)) {
      const f = document.createElement('iframe');
      f.dataset.arq = it.arq; f.title = it.nome; carregarJS(f, it.arq);
      f.setAttribute('allow', 'clipboard-read; clipboard-write; microphone; camera; fullscreen; autoplay; screen-wake-lock; web-share');
      f.addEventListener('load', () => { f.dataset.pronto = '1'; });
      quadro.appendChild(f); vivos.set(id, f);
    }
    quadro.hidden = false; document.body.style.overflow = 'hidden';
    if (id === 'aistudio' && ultimaSel.t && Date.now() - ultimaSel.q < 10 * 60000) { mandarAIStudio(ultimaSel.t, true); ultimaSel.t = ''; }
  }
  // 📤 25/11: texto selecionado no Jurídico vai para a caixa do chat do ⚡ AI Studio
  const ultimaSel = { t: '', q: 0 };
  document.addEventListener('selectionchange', () => { try { const t = String(window.getSelection() || '').trim(); if (t.length >= 15) { ultimaSel.t = t; ultimaSel.q = Date.now(); } } catch (e) {} });
  function mandarAIStudio(texto, jaAberto) {
    if (!jaAberto) abrir('aistudio');
    const f = vivos.get('aistudio'); if (!f || !texto) return;
    const enviar = () => { try { f.contentWindow.postMessage({ paraAIStudio: texto }, '*'); } catch (e) {} };
    if (f.dataset.pronto) enviar(); else f.addEventListener('load', () => { f.dataset.pronto = '1'; setTimeout(enviar, 600); }, { once: true });
  }
  J.ferramentas = { LISTA, abrir, mandarAIStudio, injetar, paraTerminal };
  J.registrar({ aba: 'ferramentas', montar });
})(window.J);
