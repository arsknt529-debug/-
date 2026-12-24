"""8COUNT ひろば: 掲示板API・体験申込・管理画面。"""
import hmac
import os
import re
import secrets
import sqlite3
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from pathlib import Path

from flask import Flask, Response, g, jsonify, render_template, request, send_from_directory
from werkzeug.middleware.proxy_fix import ProxyFix

ROOT = Path(__file__).parent
JST = timezone(timedelta(hours=9))
TOPICS = range(1, 6)
SAMPLES = {f"s{i}" for i in range(1, 6)}
EVENTS = {"e1", "e2", "e3"}
PHOTOS = ("smile", "group", "talk", "together", "coach", "care", "trainer",
          "r-roller", "r-ball", "r-balls", "r-shelf", "r-plant")
HIDE_AT = 3  # 別々の参加者からこの件数の報告で自動非表示

SCHEMA = """
CREATE TABLE IF NOT EXISTS items(
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, parent TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', topic INTEGER,
  owner TEXT NOT NULL, stamp TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
CREATE UNIQUE INDEX IF NOT EXISTS once ON items(kind, parent, owner)
  WHERE kind IN ('heart','join','mood','report');
CREATE TABLE IF NOT EXISTS trials(
  id INTEGER PRIMARY KEY, who TEXT, store TEXT, name TEXT, contact TEXT, note TEXT,
  stamp TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);
"""


def create_app(db_path=None):
    app = Flask(__name__, static_folder="public", static_url_path="")
    # 前段プロキシが必ず上書きするヘッダー名だけを指定する(例: CF-Connecting-IP)
    ip_header = os.environ.get("HIROBA_IP_HEADER", "")
    if ip_header:
        app.wsgi_app = ProxyFix(app.wsgi_app, x_for=0, x_proto=1, x_host=0)
    app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
    db_path = Path(db_path or os.environ.get("HIROBA_DB", ROOT / "data" / "hiroba.sqlite3"))
    db_path.parent.mkdir(parents=True, exist_ok=True)
    photo_dir = Path(os.environ.get("HIROBA_PHOTOS", ROOT / "public" / "photos")).resolve()
    photo_dir.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(db_path) as con:
        con.executescript(SCHEMA)
    recent = defaultdict(deque)

    def db():
        if "db" not in g:
            g.db = sqlite3.connect(db_path)
            g.db.row_factory = sqlite3.Row
        return g.db

    @app.teardown_appcontext
    def close(_):
        if "db" in g:
            g.db.close()

    @app.before_request
    def visitor():
        vid = request.cookies.get("vid", "")
        g.new = not re.fullmatch(r"[0-9a-f]{32}", vid)
        g.vid = secrets.token_hex(16) if g.new else vid

    @app.after_request
    def finish(res):
        if g.get("new") and request.path == "/api":
            res.set_cookie("vid", g.vid, max_age=31536000, httponly=True, samesite="Lax",
                           secure=request.is_secure)
        res.headers["X-Content-Type-Options"] = "nosniff"
        res.headers["X-Frame-Options"] = "DENY"
        return res

    def limited(bucket, count, seconds):
        ip = (ip_header and request.headers.get(ip_header)) or request.remote_addr
        q, now = recent[(bucket, ip)], time.monotonic()
        while q and q[0] < now - seconds:
            q.popleft()
        if len(q) >= count:
            return True
        q.append(now)
        return False

    def text(data, key, limit, required=True):
        value = data.get(key, "")
        value = value.strip() if isinstance(value, str) else ""
        return None if len(value) > limit or (required and not value) else value

    def body():
        data = request.get_json(silent=True)
        return data if isinstance(data, dict) else {}

    def now():
        return datetime.now(timezone.utc).isoformat(timespec="seconds")

    @app.get("/")
    def index():
        return app.send_static_file("index.html")

    @app.get("/healthz")
    def health():
        db().execute("SELECT 1 FROM items LIMIT 1")
        return "ok"

    @app.get("/photos/<name>.jpg")
    def photo(name):
        return send_from_directory(photo_dir, name + ".jpg")

    @app.get("/api")
    def listing():
        day = datetime.now(JST).date().isoformat()
        rows = db().execute(
            "SELECT * FROM items WHERE hidden=0 AND kind<>'report' AND (kind<>'mood' OR parent=?)"
            " ORDER BY stamp DESC, rowid DESC", (day,))
        res = jsonify([{**{k: r[k] for k in ("id", "kind", "parent", "name", "body", "topic", "stamp")},
                        "mine": r["owner"] == g.vid} for r in rows])
        res.headers["Cache-Control"] = "no-store"
        return res

    @app.post("/api")
    def write():
        data = body()
        kind, parent = data.get("kind"), data.get("parent") or ""
        if not isinstance(parent, str):
            return jsonify(error="invalid"), 400
        con = db()
        if kind == "delete":
            row = con.execute("SELECT 1 FROM items WHERE id=? AND owner=?", (parent, g.vid)).fetchone()
            if not row:
                return jsonify(error="not found"), 404
            con.execute("DELETE FROM items WHERE parent IN (SELECT id FROM items WHERE parent=?)", (parent,))
            con.execute("DELETE FROM items WHERE id=? OR parent=?", (parent, parent))
            con.commit()
            return jsonify(ok=True)

        target = con.execute("SELECT kind FROM items WHERE id=? AND hidden=0", (parent,)).fetchone()
        target = target["kind"] if target else ("post" if parent in SAMPLES else None)
        name = message = ""
        topic = data.get("topic")
        topic = topic if type(topic) is int else None
        if kind in ("post", "reply"):
            name, message = text(data, "name", 16), text(data, "body", 500)
            ok = name and message and topic in TOPICS and (target == "post" if kind == "reply" else not parent)
        elif kind == "heart":
            ok = target == "post"
        elif kind == "join":
            ok = parent in EVENTS
        elif kind == "mood":
            ok = parent == datetime.now(JST).date().isoformat() and topic in range(1, 6)
        elif kind == "report":
            ok = target in ("post", "reply") and parent not in SAMPLES
        else:
            ok = False
        if not ok:
            return jsonify(error="invalid"), 400
        if limited("text", 8, 600) if kind in ("post", "reply") else limited("tap", 60, 600):
            return jsonify(error="too many"), 429
        con.execute("INSERT OR IGNORE INTO items(id,kind,parent,name,body,topic,owner,stamp) VALUES(?,?,?,?,?,?,?,?)",
                    (secrets.token_hex(8), kind, parent, name, message, topic, g.vid, now()))
        if kind == "report":
            n = con.execute("SELECT COUNT(*) FROM items WHERE kind='report' AND parent=?", (parent,)).fetchone()[0]
            if n >= HIDE_AT:
                con.execute("UPDATE items SET hidden=1 WHERE id=?", (parent,))
        con.commit()
        return jsonify(ok=True)

    @app.post("/api/trial")
    def trial():
        data = body()
        row = [text(data, "who", 20), text(data, "store", 20), text(data, "name", 40),
               text(data, "contact", 120), text(data, "note", 500, required=False)]
        if None in row:
            return jsonify(error="invalid"), 400
        if limited("trial", 5, 3600):
            return jsonify(error="too many"), 429
        db().execute("INSERT INTO trials(who,store,name,contact,note,stamp) VALUES(?,?,?,?,?,?)", (*row, now()))
        db().commit()
        return jsonify(ok=True)

    def denied():
        password = os.environ.get("HIROBA_ADMIN_PASSWORD", "")
        if not password:
            return Response("HIROBA_ADMIN_PASSWORD を設定してください。", 503)
        given = (request.authorization.password or "") if request.authorization else ""
        if not hmac.compare_digest(given.encode(), password.encode()):
            return Response("ログインが必要です。", 401, {"WWW-Authenticate": 'Basic realm="hiroba"'})
        return None

    @app.get("/admin")
    def admin():
        if (no := denied()):
            return no
        trials = db().execute("SELECT * FROM trials ORDER BY done, id DESC").fetchall()
        posts = db().execute(
            "SELECT i.*, (SELECT COUNT(*) FROM items r WHERE r.kind='report' AND r.parent=i.id) reports"
            " FROM items i WHERE kind IN ('post','reply') ORDER BY reports DESC, stamp DESC LIMIT 300").fetchall()
        joins = dict(db().execute("SELECT parent, COUNT(*) FROM items WHERE kind='join' GROUP BY parent").fetchall())
        return render_template("admin.html", trials=trials, posts=posts, joins=joins,
                               photos=[(p, (photo_dir / f"{p}.jpg").exists()) for p in PHOTOS])

    @app.put("/admin/photos/<name>")
    def admin_photo(name):
        if (no := denied()):
            return no
        request.max_content_length = 3 * 1024 * 1024
        data = request.get_data()
        if name not in PHOTOS or not data.startswith(b"\xff\xd8\xff"):
            return jsonify(error="invalid"), 400
        tmp = photo_dir / f"{name}.tmp"
        tmp.write_bytes(data)
        tmp.replace(photo_dir / f"{name}.jpg")
        return jsonify(ok=True)

    @app.post("/admin")
    def admin_write():
        if (no := denied()):
            return no
        data = body()  # JSON必須のため、他サイトのフォームからは送れない
        sql = {"hide": "UPDATE items SET hidden=1-hidden WHERE id=?",
               "done": "UPDATE trials SET done=1-done WHERE id=?"}.get(data.get("action"))
        if not sql or not isinstance(data.get("id"), str):
            return jsonify(error="invalid"), 400
        db().execute(sql, (data["id"],))
        db().commit()
        return jsonify(ok=True)

    return app


if __name__ == "__main__":
    create_app().run(port=int(os.environ.get("PORT", 5001)))
