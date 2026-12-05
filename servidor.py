"""Servidor local de A Punto. Ejecutar con python3 servidor.py."""
import argparse
import base64
import binascii
from collections import defaultdict, deque
from contextlib import closing
from datetime import date, timedelta
import hashlib
import hmac
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import secrets
import sqlite3
import threading
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get("APUNTO_DATA", Path.home() / ".apunto"))
DB = DATA / "cuentas.sqlite3"
PUBLIC = {"index.html", "registro.html", "calendario.html", "styles.css", "estudio.css",
          "app.js", "cuenta.js", "home.js", "mes.js", "jardin.js", "planes.html", "planes.css", "planes.js"}
LIFETIME = 7 * 86400
attempts = defaultdict(deque)
lock = threading.Lock()


def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    return db


def initialize():
    DATA.mkdir(mode=0o700, parents=True, exist_ok=True)
    with closing(connect()) as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(
            id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, salt BLOB NOT NULL,
            verifier BLOB NOT NULL, avatar TEXT NOT NULL DEFAULT '📚');
        CREATE TABLE IF NOT EXISTS preferences(
            owner INTEGER PRIMARY KEY REFERENCES users, alias TEXT NOT NULL,
            week_start INTEGER NOT NULL, kind TEXT NOT NULL, study_time TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(
            digest TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users, expires INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS tasks(
            id TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users, title TEXT NOT NULL,
            kind TEXT NOT NULL, date TEXT NOT NULL, time TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);
        CREATE INDEX IF NOT EXISTS my_tasks ON tasks(owner,date);
        CREATE TABLE IF NOT EXISTS messages(
            seq INTEGER PRIMARY KEY, task TEXT NOT NULL REFERENCES tasks, question TEXT NOT NULL, answer TEXT NOT NULL,
            image_data BLOB, image_mime TEXT, file_name TEXT);
        CREATE TABLE IF NOT EXISTS pending_questions(
            task TEXT PRIMARY KEY REFERENCES tasks, question TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS study_days(
            owner INTEGER NOT NULL REFERENCES users, day TEXT NOT NULL, PRIMARY KEY(owner,day));
        """)
        columns = {row[1] for row in db.execute("PRAGMA table_info(messages)")}
        if "image_data" not in columns:
            db.execute("ALTER TABLE messages ADD COLUMN image_data BLOB")
        if "image_mime" not in columns:
            db.execute("ALTER TABLE messages ADD COLUMN image_mime TEXT")
        if "file_name" not in columns:
            db.execute("ALTER TABLE messages ADD COLUMN file_name TEXT")
    os.chmod(DB, 0o600)


class Problem(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def derive(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600_000)


def field(data, name, maximum):
    value = data.get(name)
    if not isinstance(value, str) or not value.strip() or len(value) > maximum:
        raise Problem(400, "Revisa los datos del formulario.")
    return value if name == "password" else value.strip()


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def database():
    return connect()


def lesson_answer(user, task, question, history, attachment=None):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise Problem(503, "El chat con IA todavía no está configurado. Inténtalo más tarde.")
    parts = [{"text": (
        "Eres el tutor de estudio de A Punto. Tu objetivo es ayudar al estudiante de la forma que pide y facilitarle avanzar. "
        "Si pide explícitamente que redactes, resumas o resuelvas algo, hazlo: entrega una propuesta completa, clara y adaptada a su nivel, "
        "con los pasos o el razonamiento necesario. No le regañes, no le atribuyas pereza ni le hagas justificar por qué lo necesita. "
        "Cuando venga bien, añade al final una explicación breve, una comprobación o una pregunta opcional para que también pueda aprender; "
        "no sustituyas la respuesta solicitada por pistas ni obligues al estudiante a resolverlo primero. Responde en español y de forma apropiada "
        "para estudiantes adolescentes. Usa texto plano, sin Markdown, sin asteriscos para negritas, sin almohadillas de títulos ni barras "
        "invertidas de escape. Si hay adjunto, lee su contenido y ayuda con él; si algo no se distingue o no puedes leer el formato, pregunta. "
        "No afirmes que existe una IA conectada fuera de esta consulta.\n"
        f"Tarea: {task['title']}\nTipo: {task['kind']}\nFecha: {task['date']}\n"
        f"Estudiante: {user['alias'] or 'Estudiante'}\nNueva pregunta: {question or 'Ayúdame con la imagen adjunta.'}"
    )}]
    if attachment:
        if attachment["mime"].startswith("text/"):
            parts.append({"text": f"Contenido del archivo {attachment['name']}:\n{attachment['text']}"})
        else:
            parts.append({"inlineData": {"mimeType": attachment["mime"], "data": attachment["data"]}})
    contents = []
    for entry in history[-16:]:
        role,message=entry[0],entry[1]
        old_data=entry[2] if len(entry)>2 else None
        old_mime=entry[3] if len(entry)>3 else None
        old_text=entry[5] if len(entry)>5 else None
        old_parts = [{"text": message}]
        if old_data:
            old_parts.append({"inlineData": {"mimeType": old_mime, "data": old_data}})
        if old_text:
            old_parts.append({"text": f"Contenido del archivo adjunto: {old_text}"})
        contents.append({"role": "user" if role == "user" else "model", "parts": old_parts})
    contents.append({"role": "user", "parts": parts})
    body = json.dumps({"contents": contents, "generationConfig": {"temperature": 0.55, "maxOutputTokens": 650}}).encode()
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"
    request = Request(url, data=body, headers={"Content-Type":"application/json", "x-goog-api-key":api_key}, method="POST")
    try:
        with urlopen(request, timeout=25) as response:
            result = json.loads(response.read(1_000_000))
    except HTTPError as error:
        try:
            details = json.loads(error.read(4096)).get("error", {}).get("message", "")
        except (ValueError, AttributeError):
            details = ""
        print(f"Gemini API HTTP {error.code}: {details[:400]}", flush=True)
        if error.code == 429:
            raise Problem(429, "El chat está recibiendo muchas preguntas. Espera un poco y vuelve a intentarlo.")
        if error.code == 404:
            raise Problem(502, "El modelo de Gemini configurado ya no está disponible. Se está actualizando.")
        if error.code in (400,403):
            raise Problem(502, "Gemini ha rechazado la clave o la configuración. El propietario puede revisar los registros de Render.")
        raise Problem(502, "No se pudo obtener una respuesta del asistente. Inténtalo otra vez.")
    except (URLError, TimeoutError, OSError):
        raise Problem(503, "No se pudo conectar con el asistente. Comprueba la conexión e inténtalo otra vez.")
    try:
        answer = "".join(part["text"] for candidate in result["candidates"][:1]
                        for part in candidate["content"]["parts"] if "text" in part).strip()
    except (KeyError, TypeError):
        answer = ""
    # Normaliza respuestas previas del modelo que hayan llegado con escapes Markdown literales.
    answer = re.sub(r"\\([\\`*_{}\[\]()#+.!|>~-])", r"\1", answer)
    answer = answer.replace("**", "").replace("__", "").replace("`", "")
    answer = re.sub(r"(?m)^\s{0,3}#{1,6}\s*", "", answer)
    answer = re.sub(r"(?m)^\s*[-*]\s+", "• ", answer)
    answer = re.sub(r"(?m)^\s*\d+[.)]\s+", "• ", answer)
    if not answer or len(answer)>8000:
        raise Problem(502, "El asistente no pudo preparar una respuesta. Prueba a reformular tu pregunta.")
    return answer


def task_json(row):
    return {k: (bool(row[k]) if k == "done" else row[k]) for k in ("id","title","kind","date","time","done")}


class Handler(BaseHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "same-origin")
        super().end_headers()

    def result(self, status, value, cookie=None):
        data = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        if cookie is not None:
            self.send_header("Set-Cookie", "apunto_session="+cookie+"; HttpOnly; SameSite=Lax; Path=/; Max-Age="+str(LIFETIME if cookie else 0))
        self.end_headers()
        self.wfile.write(data)

    def token(self):
        jar = cookies.SimpleCookie()
        try:
            jar.load(self.headers.get("Cookie", ""))
        except cookies.CookieError:
            return ""
        return jar["apunto_session"].value if "apunto_session" in jar else ""

    def user(self, db):
        user = db.execute("""SELECT u.id,u.email,u.avatar,COALESCE(p.alias,'') AS alias,
                             COALESCE(p.week_start,1) AS week_start,COALESCE(p.kind,'Deberes') AS kind,
                             COALESCE(p.study_time,'16:00') AS study_time
                             FROM sessions s JOIN users u ON u.id=s.owner LEFT JOIN preferences p ON p.owner=u.id
                             WHERE s.digest=? AND s.expires>?""", (digest(self.token()), time.time())).fetchone()
        if user is None:
            raise Problem(401, "Inicia sesión para abrir tu cuenta.")
        return user

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in ("/api/state","/calendario.html","/registro.html"):
            with closing(connect()) as db:
                try:
                    user = self.user(db)
                except Problem as error:
                    if path == "/api/state":
                        return self.result(error.status, {"error":error.message})
                    if path == "/calendario.html":
                        return self.redirect("/registro.html?modo=entrar")
                else:
                    if path == "/registro.html":
                        return self.redirect("/calendario.html")
                    if path == "/api/state":
                        db.execute("BEGIN")
                        tasks = {r["id"]:dict(task_json(r),history=[]) for r in db.execute("SELECT * FROM tasks WHERE owner=? ORDER BY date,time", (user["id"],))}
                        for m in db.execute("""SELECT m.* FROM messages m JOIN tasks t ON t.id=m.task
                                             WHERE t.owner=? ORDER BY seq""",(user["id"],)):
                            image = base64.b64encode(m["image_data"]).decode("ascii") if m["image_data"] and not (m["image_mime"] or "").startswith("text/") else None
                            file_text = m["image_data"].decode("utf-8",errors="replace") if m["image_data"] and (m["image_mime"] or "").startswith("text/") else None
                            saved_name=m["file_name"] or ("Imagen adjunta" if (m["image_mime"] or "").startswith("image/") else "Documento PDF" if m["image_mime"]=="application/pdf" else "Documento adjunto" if m["image_mime"] else None)
                            tasks[m["task"]]["history"].extend([["user",m["question"],image,m["image_mime"],saved_name,file_text],["assistant",m["answer"],None,None,None,None]])
                        return self.result(200, {"user":dict(user),"tasks":list(tasks.values())})
        name = path.lstrip("/") or "index.html"
        if name in ("calendario.html","registro.html") and path != "/"+name:
            return self.redirect("/"+name)
        file = (ROOT / name).resolve()
        if not (name in PUBLIC or (ROOT / "assets") in file.parents) or not file.is_file():
            return self.send_error(404)
        data = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def redirect(self, url):
        self.send_response(303)
        self.send_header("Location",url)
        self.end_headers()

    def do_POST(self):
        try:
            if self.headers.get("X-A-Punto") != "1" or self.headers.get_content_type() != "application/json":
                raise Problem(403, "Solicitud no permitida.")
            length = int(self.headers.get("Content-Length","0"))
            limit = 30_000_000 if urlsplit(self.path).path == "/api/ask" else 16384
            if not 0 < length <= limit:
                raise Problem(400, "Solicitud no válida.")
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise Problem(400, "Solicitud no válida.")
            with closing(connect()) as db, db:
                answer, cookie = self.mutate(db, urlsplit(self.path).path, data)
            self.result(200, answer, cookie)
        except Problem as error:
            self.result(error.status, {"error":error.message})
        except (ValueError, UnicodeError):
            self.result(400, {"error":"Revisa los datos enviados."})
        except sqlite3.Error:
            self.result(503, {"error":"No se pudo guardar el cambio. Inténtalo otra vez."})

    def mutate(self, db, path, data):
        if path in ("/api/register","/api/login"):
            email = field(data,"email",254).lower()
            password = field(data,"password",256)
            if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
                raise Problem(400,"Introduce un correo válido.")
            with lock:
                queue = attempts[self.client_address[0]]
                now = time.monotonic()
                while queue and queue[0] < now-300:
                    queue.popleft()
                if len(queue)>=30:
                    raise Problem(429,"Demasiados intentos. Espera cinco minutos.")
                queue.append(now)
            if path == "/api/register":
                salt = secrets.token_bytes(16)
                try:
                    uid = db.execute("INSERT INTO users(email,salt,verifier) VALUES(?,?,?)",
                                     (email,salt,derive(password,salt))).lastrowid
                except sqlite3.IntegrityError:
                    raise Problem(409,"No se pudo crear esta cuenta. Si ya tienes una, inicia sesión.")
            else:
                row = db.execute("SELECT * FROM users WHERE email=?",(email,)).fetchone()
                supplied = derive(password,row["salt"] if row else bytes(16))
                if not row or not hmac.compare_digest(supplied,row["verifier"]):
                    raise Problem(401,"El correo o la contraseña son incorrectos.")
                uid = row["id"]
            token = secrets.token_urlsafe(32)
            db.execute("DELETE FROM sessions WHERE expires<=? OR digest=?", (time.time(),digest(self.token())))
            db.execute("INSERT INTO sessions VALUES(?,?,?)",(digest(token),uid,int(time.time())+LIFETIME))
            return {}, token
        current_user = self.user(db)
        uid = current_user["id"]
        if self.headers.get("X-Cuenta") != str(uid):
            raise Problem(409,"La cuenta activa ha cambiado. Recarga la página.")
        if path == "/api/study-day":
            day_value=field(data,"day",10)
            try:
                visit_day=date.fromisoformat(day_value)
            except ValueError:
                raise Problem(400,"La fecha de actividad no es válida.")
            if visit_day.isoformat()!=day_value or abs((visit_day-date.today()).days)>1:
                raise Problem(400,"La fecha de actividad no es válida.")
            db.execute("INSERT OR IGNORE INTO study_days(owner,day) VALUES(?,?)",(uid,day_value))
            active_days={row[0] for row in db.execute("SELECT day FROM study_days WHERE owner=?",(uid,))}
            streak=0
            cursor=visit_day
            while cursor.isoformat() in active_days:
                streak+=1
                cursor-=timedelta(days=1)
            week=[(visit_day-timedelta(days=offset)).isoformat() for offset in range(6,-1,-1)]
            return {"day":day_value,"streak":streak,"week":[{"day":value,"active":value in active_days} for value in week]},None
        if path == "/api/logout":
            db.execute("DELETE FROM sessions WHERE digest=?",(digest(self.token()),))
            return {}, ""
        if path == "/api/avatar":
            if data.get("avatar") not in ("📚","✏️","⏰","⭐","🎒"):
                raise Problem(400,"Elige un avatar de la lista.")
            db.execute("UPDATE users SET avatar=? WHERE id=?",(data["avatar"],uid))
        elif path == "/api/preferences":
            alias = data.get("alias")
            week = data.get("week_start")
            kind = data.get("kind")
            hour = field(data,"study_time",5)
            if not isinstance(alias,str) or len(alias)>32 or type(week) is not int or week not in (0,1):
                raise Problem(400,"Revisa el alias y el primer día de la semana.")
            if kind not in ("Deberes","Estudio","Examen") or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d",hour):
                raise Problem(400,"Revisa el tipo de tarea y la hora.")
            db.execute("""INSERT INTO preferences(owner,alias,week_start,kind,study_time) VALUES(?,?,?,?,?)
                          ON CONFLICT(owner) DO UPDATE SET alias=excluded.alias,week_start=excluded.week_start,
                          kind=excluded.kind,study_time=excluded.study_time""",(uid,alias.strip(),week,kind,hour))
        elif path == "/api/tasks":
            title, kind = field(data,"title",80), field(data,"kind",12)
            day = field(data,"date",10)
            hour = data.get("time", "")
            if not isinstance(hour,str) or len(hour)>5:
                raise Problem(400,"Revisa la hora opcional.")
            hour=hour.strip()
            if day != date.fromisoformat(day).isoformat() or (hour and not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d",hour)) or kind not in ("Examen","Estudio","Deberes"):
                raise Problem(400,"Revisa el tipo y el día de la tarea.")
            tid = secrets.token_hex(16)
            db.execute("INSERT INTO tasks(id,owner,title,kind,date,time) VALUES(?,?,?,?,?,?)",(tid,uid,title,kind,day,hour))
            return {"id":tid,"title":title,"kind":kind,"date":day,"time":hour,"done":False,"history":[]},None
        elif path in ("/api/complete","/api/message"):
            tid = field(data,"id",32)
            if not db.execute("SELECT 1 FROM tasks WHERE owner=? AND id=?",(uid,tid)).fetchone():
                raise Problem(404,"No se encontró la tarea.")
            if path == "/api/complete":
                if not isinstance(data.get("done"),bool):
                    raise Problem(400,"Estado no válido.")
                db.execute("UPDATE tasks SET done=? WHERE owner=? AND id=?",(data["done"],uid,tid))
            else:
                raise Problem(400,"Ruta no válida.")
        elif path == "/api/ask":
            tid = field(data,"id",32)
            question = data.get("question", "")
            if not isinstance(question,str) or len(question)>600:
                raise Problem(400,"El mensaje es demasiado largo.")
            question=question.strip()
            file_b64=data.get("file")
            file_mime=data.get("file_mime")
            file_name=data.get("file_name", "adjunto")
            attachment=None
            if file_b64 is not None:
                allowed={"image/jpeg","image/png","image/webp","application/pdf","text/plain","text/markdown","text/csv"}
                if file_mime not in allowed or not isinstance(file_b64,str) or len(file_b64)>28_000_000:
                    raise Problem(400,"Adjunta una imagen, PDF o documento de hasta 20 MB.")
                if not isinstance(file_name,str) or len(file_name)>180:
                    raise Problem(400,"El nombre del archivo no es válido.")
                try:
                    file_bytes=base64.b64decode(file_b64,validate=True)
                except (ValueError,binascii.Error):
                    raise Problem(400,"No se pudo leer el archivo. Vuelve a seleccionarlo.")
                max_bytes=20_000_000 if not file_mime.startswith("image/") else 20_000_000
                if not file_bytes or len(file_bytes)>max_bytes:
                    raise Problem(400,"El archivo debe ocupar menos de 20 MB.")
                attachment={"mime":file_mime,"name":file_name,"data":file_b64}
                if file_mime.startswith("text/"):
                    try:
                        attachment["text"]=file_bytes.decode("utf-8-sig")[:60000]
                    except UnicodeDecodeError:
                        raise Problem(400,"El documento debe estar guardado como texto UTF-8.")
                    attachment["data"]=attachment["text"]
                    attachment["bytes"]=attachment["text"].encode("utf-8")
                else:
                    attachment["bytes"]=file_bytes
            if not question and not attachment:
                raise Problem(400,"Escribe una pregunta o adjunta un archivo.")
            task = db.execute("SELECT id,title,kind,date FROM tasks WHERE owner=? AND id=?",(uid,tid)).fetchone()
            if task is None:
                raise Problem(404,"No se encontró la tarea.")
            if db.execute("SELECT 1 FROM pending_questions WHERE task=?",(tid,)).fetchone():
                raise Problem(409,"Esta tarea ya está preparando una respuesta.")
            stored_question=question or f"Ayúdame con el archivo adjunto: {file_name}."
            db.execute("INSERT INTO pending_questions(task,question) VALUES(?,?)",(tid,stored_question))
            db.commit()
            history=[]
            for message in db.execute("SELECT question,answer,image_data,image_mime FROM (SELECT * FROM messages WHERE task=? ORDER BY seq DESC LIMIT 8) ORDER BY seq",(tid,)):
                old_data=message["image_data"]
                old_mime=message["image_mime"]
                old_encoded=base64.b64encode(old_data).decode("ascii") if old_data and not (old_mime or "").startswith("text/") else None
                old_text=old_data.decode("utf-8",errors="replace") if old_data and (old_mime or "").startswith("text/") else None
                history.extend([["user",message["question"],old_encoded,old_mime,None,old_text],
                                ["assistant",message["answer"],None,None,None,None]])
            try:
                answer=lesson_answer(current_user,task,stored_question,history,attachment)
                db.execute("BEGIN IMMEDIATE")
                pending=db.execute("SELECT question FROM pending_questions WHERE task=?",(tid,)).fetchone()
                if pending is None or pending["question"]!=stored_question:
                    raise Problem(409,"La conversación cambió. Vuelve a enviar tu pregunta.")
                db.execute("INSERT INTO messages(task,question,answer,image_data,image_mime,file_name) VALUES(?,?,?,?,?,?)",
                           (tid,stored_question,answer,attachment["bytes"] if attachment else None,
                            attachment["mime"] if attachment else None,attachment["name"] if attachment else None))
                db.execute("DELETE FROM pending_questions WHERE task=?",(tid,))
                return {"question":stored_question,"answer":answer,
                        "file":file_b64 if attachment and not attachment["mime"].startswith("text/") else None,
                        "file_mime":file_mime if attachment else None,"file_name":file_name if attachment else None,
                        "file_text":attachment["text"] if attachment and attachment["mime"].startswith("text/") else None},None
            except Problem as error:
                if db.in_transaction:db.rollback()
                db.execute("DELETE FROM pending_questions WHERE task=? AND question=?",(tid,stored_question))
                db.commit()
                return {"error":error.message,"question":stored_question,"answer":None,
                        "file":file_b64 if attachment and not attachment["mime"].startswith("text/") else None,
                        "file_mime":file_mime if attachment else None,"file_name":file_name if attachment else None,
                        "file_text":attachment["text"] if attachment and attachment["mime"].startswith("text/") else None},None
            except Exception:
                if db.in_transaction:db.rollback()
                db.execute("DELETE FROM pending_questions WHERE task=? AND question=?",(tid,stored_question))
                db.commit()
                return {"error":"No se pudo completar la respuesta. Inténtalo otra vez.","question":stored_question,"answer":None,
                        "file":file_b64 if attachment and not attachment["mime"].startswith("text/") else None,
                        "file_mime":file_mime if attachment else None,"file_name":file_name if attachment else None,
                        "file_text":attachment["text"] if attachment and attachment["mime"].startswith("text/") else None},None
        else:
            raise Problem(404,"Ruta no encontrada.")
        return {}, None


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port",type=int,default=os.environ.get("PORT",4173))
    args = parser.parse_args()
    os.umask(0o077)
    initialize()
    host = "0.0.0.0" if os.environ.get("RENDER") == "true" else "127.0.0.1"
    server = ThreadingHTTPServer((host,args.port),Handler)
    print(f"A Punto en http://{host}:{args.port}",flush=True)
    server.serve_forever()
