from tests.conftest import login

API = "/api/v1"
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 64
PDF = b"%PDF-1.4\n" + b"0" * 64


def upload(client, headers, name="proof.png", data=PNG):
    return client.post(f"{API}/student/files", headers=headers, files={"file": (name, data, "application/octet-stream")})


def test_upload_and_download_as_owner(client, auth):
    r = upload(client, auth)
    assert r.status_code == 201
    body = r.json()
    assert body["name"] == "proof.png" and body["size"] == len(PNG) and body["link"] == f"portal-file:{body['id']}/proof.png"
    d = client.get(f"{API}/files/{body['id']}", headers=auth)
    assert d.status_code == 200 and d.content == PNG
    assert d.headers["content-disposition"].startswith("attachment") and d.headers["x-content-type-options"] == "nosniff"
    assert d.headers["content-type"].startswith("image/png")


def test_upload_needs_sign_in_and_a_student(client):
    assert client.post(f"{API}/student/files", files={"file": ("a.png", PNG)}).status_code == 401
    mentor = login(client, "mentor1@example.edu")
    assert upload(client, mentor).status_code == 403


def test_bad_files_are_refused(client, auth):
    assert upload(client, auth, "run.exe", b"MZ" + b"0" * 50).status_code == 422
    assert upload(client, auth, "page.html", b"<script>alert(1)</script>").status_code == 422
    assert upload(client, auth, "fake.png", b"this is not a png").status_code == 422  # name says png, bytes say no
    assert upload(client, auth, "fake.pdf", PNG).status_code == 422
    assert upload(client, auth, "empty.txt", b"").status_code == 422
    assert upload(client, auth, "bin.txt", b"abc\x00def").status_code == 422
    big = upload(client, auth, "big.pdf", PDF + b"0" * (5 * 1024 * 1024))
    assert big.status_code == 413


def test_file_name_cannot_escape_the_upload_folder(client, auth):
    r = upload(client, auth, "../../etc/passwd.png", PNG)
    assert r.status_code == 201 and r.json()["name"] == "passwd.png"
    r2 = upload(client, auth, "we<ird>name.pdf", PDF)
    assert r2.json()["name"] == "we_ird_name.pdf"


def test_only_the_owner_an_assigned_mentor_or_admin_can_download(client, auth):
    fid = upload(client, auth).json()["id"]
    assert client.get(f"{API}/files/{fid}").status_code == 401
    assert client.get(f"{API}/files/{fid}", headers=login(client, "student.b@example.edu")).status_code == 404
    assert client.get(f"{API}/files/{fid}", headers=login(client, "mentor1@example.edu")).status_code == 200  # assigned to this student
    assert client.get(f"{API}/files/{fid}", headers=login(client, "admin@example.edu")).status_code == 200
    assert client.get(f"{API}/files/not-a-real-id", headers=auth).status_code == 404


def test_attach_a_file_to_a_submission_and_an_event(client, auth, task_id):
    link = upload(client, auth, "evidence.pdf", PDF).json()["link"]
    tid = task_id("Label 50 new cattle images")
    r = client.post(f"{API}/student/tasks/{tid}/submissions", headers=auth, json={"note": "Labelled all 50", "evidenceLinks": [link, "https://example.com/x"]})
    assert r.status_code == 201 and link in r.json()["submissions"][0]["evidenceLinks"]
    e = client.post(f"{API}/student/events/ev-orientation/register", headers=auth, json={"status": "evidence_submitted", "evidenceLinks": [link]})
    assert e.status_code == 200 and e.json()["evidenceLinks"] == [link]


def test_cannot_attach_someone_elses_or_a_made_up_file(client, auth, task_id):
    other = login(client, "student.b@example.edu")
    their_link = upload(client, other, "theirs.png").json()["link"]
    tid = task_id("Label 50 new cattle images")
    body = lambda link: {"note": "Labelled all 50", "evidenceLinks": [link]}  # noqa: E731
    assert client.post(f"{API}/student/tasks/{tid}/submissions", headers=auth, json=body(their_link)).status_code == 422
    assert client.post(f"{API}/student/tasks/{tid}/submissions", headers=auth, json=body("portal-file:00000000-0000-0000-0000-000000000000/x.png")).status_code == 422
    assert client.post(f"{API}/student/tasks/{tid}/submissions", headers=auth, json=body("javascript:alert(1)")).status_code == 422
