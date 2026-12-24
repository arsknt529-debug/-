import base64
import os
import tempfile
import unittest
from datetime import datetime

from app import JST, create_app


class HirobaTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        os.environ["HIROBA_PHOTOS"] = os.path.join(self.tmp.name, "photos")
        os.environ["HIROBA_IP_HEADER"] = "CF-Connecting-IP"
        self.app = create_app(os.path.join(self.tmp.name, "t.sqlite3"))
        self.a, self.b = self.visitor(), self.visitor()

    def tearDown(self):
        self.tmp.cleanup()

    def visitor(self):
        c = self.app.test_client()
        c.get("/api")
        return c

    def post(self, c, **d):
        return c.post("/api", json=d).status_code

    def make(self, c):
        self.assertEqual(self.post(c, kind="post", name="あ", body="こんにちは", topic=5), 200)
        return next(x["id"] for x in c.get("/api").json if x["kind"] == "post")

    def test_owner_only_delete_and_cascade(self):
        pid = self.make(self.a)
        self.assertEqual(self.post(self.b, kind="reply", parent=pid, name="い", body="はい", topic=5), 200)
        self.assertFalse(any(x["mine"] for x in self.b.get("/api").json if x["id"] == pid))
        self.assertEqual(self.post(self.b, kind="delete", parent=pid), 404)
        self.assertEqual(self.post(self.a, kind="delete", parent=pid), 200)
        self.assertEqual(self.a.get("/api").json, [])

    def test_one_tap_counts_once(self):
        day = datetime.now(JST).date().isoformat()
        for _ in range(2):
            self.post(self.a, kind="heart", parent="s1")
            self.post(self.a, kind="mood", parent=day, topic=1)
        self.assertEqual(len(self.a.get("/api").json), 2)

    def test_invalid(self):
        for d in ({"kind": "post", "name": "", "body": "x", "topic": 1}, {"kind": "post", "name": "a", "body": "x" * 501, "topic": 1},
                  {"kind": "post", "name": "a", "body": "x", "topic": 9}, {"kind": "reply", "parent": "zz", "name": "a", "body": "x", "topic": 1},
                  {"kind": "join", "parent": "e9"}, {"kind": "admin"}, {"kind": "heart", "parent": {}}):
            self.assertEqual(self.post(self.a, **d), 400, d)

    def test_reports_hide(self):
        pid = self.make(self.a)
        for _ in range(3):
            self.post(self.b, kind="report", parent=pid)
        self.assertEqual(len(self.a.get("/api").json), 1)
        for _ in range(2):
            self.post(self.visitor(), kind="report", parent=pid)
        self.assertEqual(self.a.get("/api").json, [])

    def test_rate_limit(self):
        codes = [self.post(self.a, kind="post", name="a", body="x", topic=1) for _ in range(9)]
        self.assertEqual(codes, [200] * 8 + [429])

        other = {"CF-Connecting-IP": "203.0.113.9"}
        self.assertEqual(self.a.post("/api", headers=other, json={"kind": "post", "name": "a", "body": "x", "topic": 1}).status_code, 200)
        self.assertEqual(self.a.post("/api", headers={"X-Forwarded-For": "9.9.9.9"}, json={"kind": "post", "name": "a", "body": "x", "topic": 1}).status_code, 429)

    def test_photos(self):
        os.environ["HIROBA_ADMIN_PASSWORD"] = "pw"
        h = {"Authorization": "Basic " + base64.b64encode(b"x:pw").decode()}
        jpg = b"\xff\xd8\xff" + b"0" * 200_000
        put = lambda n, d, **k: self.a.put(f"/admin/photos/{n}", data=d, **k).status_code
        self.assertEqual(put("smile", jpg), 401)
        self.assertEqual(self.a.get("/photos/smile.jpg").status_code, 404)
        self.assertEqual(put("smile", b"<html>", headers=h), 400)
        self.assertEqual(put("other", jpg, headers=h), 400)
        self.assertEqual(put("smile", jpg + b"0" * 3_200_000, headers=h), 413)
        self.assertEqual(put("smile", jpg, headers=h), 200)
        with self.a.get("/photos/smile.jpg") as res:
            self.assertEqual(res.data, jpg)
        self.assertEqual(self.a.get("/healthz").text, "ok")

    def test_trial_and_admin(self):
        d = {"who": "自分", "store": "伏見店", "name": "<b>山</b>", "contact": "a@example.com", "note": ""}
        self.assertEqual(self.a.post("/api/trial", json=d).status_code, 200)
        self.assertEqual(self.a.post("/api/trial", json={**d, "contact": ""}).status_code, 400)
        self.assertNotIn("example.com", self.a.get("/api").text)
        os.environ.pop("HIROBA_ADMIN_PASSWORD", None)
        self.assertEqual(self.a.get("/admin").status_code, 503)
        os.environ["HIROBA_ADMIN_PASSWORD"] = "pw"
        self.assertEqual(self.a.get("/admin").status_code, 401)
        self.assertEqual(self.a.post("/admin", json={"action": "done", "id": "1"}).status_code, 401)
        h = {"Authorization": "Basic " + base64.b64encode(b"x:pw").decode()}
        page = self.a.get("/admin", headers=h).text
        self.assertIn("a@example.com", page)
        self.assertNotIn("<b>山</b>", page)
        self.assertEqual(self.a.post("/admin", headers=h, data={"action": "done", "id": "1"}).status_code, 400)
        self.assertEqual(self.a.post("/admin", headers=h, json={"action": "done", "id": "1"}).status_code, 200)


if __name__ == "__main__":
    unittest.main()
