# -*- coding: utf-8 -*-
"""💻 SK Terminal — liga o terminal do COMPUTADOR para o jurídico / AI Studio abertos no navegador (Edge/Chrome).
Fala o mesmo "idioma" do Termux (ttyd), então o ⌨️ dos apps conecta sozinho em 127.0.0.1:7681.
Segurança: só aceita conexão deste computador (127.0.0.1) e de quem tiver o CÓDIGO (fica em sk-terminal-codigo.txt
na pasta temporária do seu usuário — site de fora não consegue ler). Só usa o que já vem com o Python."""
import os, sys, socket, threading, hashlib, base64, struct, subprocess, json, secrets, re, tempfile, codecs, time

WIN = os.name == "nt"
PORTA = 7681
ARQ_COD = os.path.join(tempfile.gettempdir(), "sk-terminal-codigo.txt")
GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
try: sys.stdout.reconfigure(errors="replace")
except Exception: pass

def arg(nome, padrao=""):
    a = sys.argv
    return a[a.index(nome) + 1] if nome in a and a.index(nome) + 1 < len(a) else padrao

CASA = os.path.abspath(os.path.expanduser(arg("--pasta") or "~"))
cod = arg("--token") or secrets.token_hex(3).upper()
try:
    with open(ARQ_COD, "w") as f: f.write(cod)
except OSError: pass

def codigo_atual():
    try:
        with open(ARQ_COD) as f: return f.read().strip()
    except OSError: return cod

def origem_ok(o):
    o = (o or "").strip().lower()
    return o in ("", "null", "file://") or o.startswith("http://127.0.0.1:") or o.startswith("http://localhost:") or o in ("http://127.0.0.1", "http://localhost")

RODANDO = set()
def matar(p):
    try:
        if WIN: subprocess.run(["taskkill", "/pid", str(p.pid), "/T", "/F"], capture_output=True, timeout=8)
        else: os.killpg(p.pid, 9)
    except Exception:
        try: p.kill()
        except Exception: pass

class Sessao:
    def __init__(self, s):
        self.s, self.trava = s, threading.Lock()
        self.cwd, self.env = CASA, dict(os.environ)
        self.buf, self.hist, self.hi, self.proc, self.linhaProc = "", [], 0, None, ""

    # ---- websocket ----
    def enviar_frame(self, dados, op=2):
        n = len(dados)
        cab = bytes([0x80 | op]) + (bytes([n]) if n < 126 else bytes([126]) + struct.pack(">H", n) if n < 65536 else bytes([127]) + struct.pack(">Q", n))
        with self.trava:
            try: self.s.sendall(cab + dados)
            except OSError: pass
    def mandar(self, t):
        self.enviar_frame(b"0" + re.sub(r"\r?\n", "\r\n", str(t)).encode("utf-8", "replace"))
    def ler_exato(self, n):
        b = b""
        while len(b) < n:
            c = self.s.recv(n - len(b))
            if not c: raise ConnectionError
            b += c
        return b
    def ler_frame(self):
        a, b = self.ler_exato(2)
        op, mask, n = a & 0x0F, b & 0x80, b & 0x7F
        if n == 126: n = struct.unpack(">H", self.ler_exato(2))[0]
        elif n == 127: n = struct.unpack(">Q", self.ler_exato(8))[0]
        m = self.ler_exato(4) if mask else b"\0\0\0\0"
        d = bytearray(self.ler_exato(n))
        for i in range(n): d[i] ^= m[i % 4]
        return op, bytes(d)

    # ---- terminal ----
    def curto(self):
        try:
            r = os.path.relpath(self.cwd, CASA)
            return "📁 " + ("~" if r == "." else "~" + os.sep + r) if not r.startswith("..") else self.cwd
        except ValueError: return self.cwd
    def prompt(self): self.mandar("\r\n\x1b[32m" + self.curto() + "\x1b[0m> ")
    def expandir(self, alvo):
        alvo = re.sub(r'^/d\s+', "", alvo.strip(), flags=re.I).replace('"', "").replace("'", "")
        if not alvo: return os.path.expanduser("~")
        alvo = os.path.expandvars(alvo)
        if alvo == "~" or alvo.startswith("~/") or alvo.startswith("~\\"): alvo = os.path.join(os.path.expanduser("~"), alvo[2:])
        return os.path.abspath(os.path.join(self.cwd, alvo))
    def rodar(self, linha):
        linha = linha.strip()
        if not linha: return self.prompt()
        self.hist.append(linha); self.hi = len(self.hist)
        m = re.match(r"^cd(?:\s+(.*))?$", linha, re.I)
        if m and not re.search(r"&&|\|\||[&|;]", linha):  # "cd pasta" sozinho muda a pasta; "cd x && y" vai inteiro para o Windows
            alvo = self.expandir(m.group(1) or "")
            if os.path.isdir(alvo): self.cwd = alvo
            else: self.mandar("\r\nPasta não existe: " + alvo)
            return self.prompt()
        if re.match(r"^(cls|clear)$", linha, re.I): self.mandar("\x1b[2J\x1b[H"); return self.prompt()
        envf = None
        if re.search(r"\b(set|export|unset)\b", linha, re.I):  # guarda as variáveis (SK_PROCESSO, SKPY…) para a próxima linha
            envf = os.path.join(tempfile.gettempdir(), "sk-env-%d-%d.txt" % (os.getpid(), id(self)))
        if WIN:
            cmd = "chcp 65001>nul & " + linha + (' & set >"' + envf + '"' if envf else "")
            kw = dict(shell=True, creationflags=0x00000200 | 0x08000000)  # grupo novo + sem janela
        else:
            cmd = linha + ('; env -0 >"' + envf + '"' if envf else "")
            kw = dict(shell=True, executable="/bin/bash", start_new_session=True)
        env = dict(self.env); env["PYTHONIOENCODING"] = "utf-8"; env["PYTHONUNBUFFERED"] = "1"
        try:
            self.proc = subprocess.Popen(cmd, cwd=self.cwd, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, **kw)
        except Exception as e:
            self.mandar("\r\n" + str(e)); self.proc = None; return self.prompt()
        p = self.proc; RODANDO.add(p)
        def ler():
            dec = codecs.getincrementaldecoder("utf-8")("replace")
            while True:
                c = os.read(p.stdout.fileno(), 65536)
                if not c: break
                self.mandar(dec.decode(c))
            code = p.wait(); RODANDO.discard(p)
            if envf and os.path.exists(envf):
                try:
                    with open(envf, "rb") as f: raw = f.read()
                    itens = raw.split(b"\0") if not WIN else raw.splitlines()
                    novo = {}
                    for it in itens:
                        t = it.decode("utf-8", "replace")
                        if "=" in t and not t.startswith("="): k, v = t.split("=", 1); novo[k] = v
                    if novo: self.env = novo
                    os.remove(envf)
                except Exception: pass
            self.proc = None; self.linhaProc = ""
            if code: self.mandar("\r\n\x1b[33m[terminou com código %s]\x1b[0m" % code)
            self.prompt()
        threading.Thread(target=ler, daemon=True).start()
    def trocar_linha(self, nova): self.mandar("\b \b" * len(self.buf)); self.buf = nova; self.mandar(self.buf)
    def tecla(self, t):
        if self.proc:
            for ch in t:
                if ch == "\x03": self.mandar("^C"); matar(self.proc)
                elif ch == "\r":
                    self.mandar("\r\n")
                    try: self.proc.stdin.write((self.linhaProc + "\n").encode("utf-8")); self.proc.stdin.flush()
                    except Exception: pass
                    self.linhaProc = ""
                elif ch in ("\x7f", "\b"):
                    if self.linhaProc: self.linhaProc = self.linhaProc[:-1]; self.mandar("\b \b")
                elif ch >= " ": self.linhaProc += ch; self.mandar(ch)
            return
        if t == "\x1b[A":
            if self.hi > 0: self.hi -= 1; self.trocar_linha(self.hist[self.hi])
            return
        if t == "\x1b[B":
            if self.hi < len(self.hist): self.hi += 1; self.trocar_linha(self.hist[self.hi] if self.hi < len(self.hist) else "")
            return
        if t.startswith("\x1b"): return
        for i, ch in enumerate(t):
            if ch in ("\r", "\n"):
                self.mandar("\r\n"); l, self.buf = self.buf, ""; self.rodar(l)
                if self.proc: return self.tecla(t[i + 1:])
            elif ch in ("\x7f", "\b"):
                if self.buf: self.buf = self.buf[:-1]; self.mandar("\b \b")
            elif ch == "\x03": self.mandar("^C"); self.buf = ""; self.prompt()
            elif ch >= " ": self.buf += ch; self.mandar(ch)

def atender(s, end):
    ses = Sessao(s)
    try:
        req = b""
        while b"\r\n\r\n" not in req:
            c = s.recv(4096)
            if not c or len(req) > 16384: return
            req += c
        linhas = req.split(b"\r\n\r\n")[0].decode("latin-1").split("\r\n")
        cab = {k.strip().lower(): v.strip() for k, v in (l.split(":", 1) for l in linhas[1:] if ":" in l)}
        if "websocket" not in cab.get("upgrade", "").lower():
            corpo = "SK Terminal ligado. Abra o jurídico / AI Studio e toque em ⌨️.".encode("utf-8")
            s.sendall(b"HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: %d\r\n\r\n" % len(corpo) + corpo); return
        if not origem_ok(cab.get("origin")):
            s.sendall(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n"); print("⛔ recusei um site de fora:", cab.get("origin")); return
        aceita = base64.b64encode(hashlib.sha1((cab.get("sec-websocket-key", "") + GUID).encode()).digest()).decode()
        proto = "\r\nSec-WebSocket-Protocol: tty" if "tty" in cab.get("sec-websocket-protocol", "") else ""
        s.sendall(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + aceita + proto + "\r\n\r\n").encode())
        pronto = False
        while True:
            op, d = ses.ler_frame()
            if op == 8: break
            if op == 9: ses.enviar_frame(d, 10); continue
            if op not in (1, 2, 0): continue
            if not pronto:
                pronto = True
                tk = ""
                try: tk = str(json.loads(d.decode("utf-8")).get("AuthToken", "")).strip().upper()
                except Exception: pass
                if tk != codigo_atual().upper():
                    ses.mandar("SK-TOKEN-ERRADO\r\n❌ Falta o CÓDIGO certo. Ele aparece na janela preta do SK Terminal: " + ("(você já pôs um, mas é de outra vez)" if tk else ""))
                    print("🔑 Pediram para entrar sem o código certo. O código é:", codigo_atual())
                    time.sleep(0.3); break
                ses.mandar("\x1b[36m💻 Terminal do computador (" + ("Windows" if WIN else sys.platform) + ") SK-PC-TERMINAL os=" + ("win32" if WIN else sys.platform) + "\x1b[0m\r\nDigite um comando e Enter. Ctrl+C para parar. Pasta inicial: " + CASA)
                ses.prompt(); print("✅ App conectado (" + time.strftime("%H:%M") + ")"); continue
            if d[:1] == b"0": ses.tecla(d[1:].decode("utf-8", "replace"))
    except (ConnectionError, OSError):
        pass
    finally:
        if ses.proc: matar(ses.proc)
        try: s.close()
        except OSError: pass

def definir(token=None, pasta=None):
    """Para quem usa como módulo (o SK-Juridico-PC.py): troca o código e a pasta inicial."""
    global cod, CASA
    if pasta: CASA = os.path.abspath(os.path.expanduser(pasta))
    if token:
        cod = str(token).upper()
        try:
            with open(ARQ_COD, "w") as f: f.write(cod)
        except OSError: pass

def ligar_em_fundo(token=None, pasta=None):
    """Liga o terminal numa linha de fundo. Devolve True se ligou agora, False se já estava ligado (outro)."""
    definir(token, pasta)
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    if not WIN: srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try: srv.bind(("127.0.0.1", PORTA))
    except OSError: return False
    srv.listen(8)
    def laco():
        while True:
            c, e = srv.accept()
            threading.Thread(target=atender, args=(c, e), daemon=True).start()
    threading.Thread(target=laco, daemon=True).start()
    return True

def main():
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    if not WIN: srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try: srv.bind(("127.0.0.1", PORTA))
    except OSError:
        print("✅ O SK Terminal JÁ ESTÁ LIGADO (outra janela). Código atual:", codigo_atual())
        print("Pode fechar esta janela."); return
    srv.listen(8)
    print("=" * 52)
    print("  💻 SK TERMINAL LIGADO — deixe esta janela aberta")
    print("  (pode minimizar; fechar = desliga o terminal)")
    print("")
    print("  CÓDIGO:  " + codigo_atual())
    print("")
    print("  No app: toque em ⌨️ Terminal. Se ele pedir o código,")
    print("  digite o de cima. Pasta inicial: " + CASA)
    print("=" * 52)
    try:
        while True:
            c, e = srv.accept()
            threading.Thread(target=atender, args=(c, e), daemon=True).start()
    except KeyboardInterrupt:
        pass
    finally:
        for p in list(RODANDO): matar(p)

if __name__ == "__main__":
    main()
