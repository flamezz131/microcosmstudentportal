API = "/api/v1/student"


def test_list_and_detail(client, auth, task_id):
    tid = task_id("Label 50 new cattle images")
    d = client.get(f"{API}/tasks/{tid}", headers=auth).json()
    assert d["status"] == "in_progress" and d["projectTitle"] == "DairyCV" and d["assignedBy"] == "Mentor 1"
    assert d["allowedStatuses"] == ["blocked"] and d["comments"][0]["authorRole"] == "mentor"


def test_late_open_task_shows_as_overdue(client, auth, task_id):
    tid = task_id("Report unclear images to the mentor")
    assert client.get(f"{API}/tasks/{tid}", headers=auth).json()["status"] == "overdue"


def test_unknown_task_is_404(client, auth):
    assert client.get(f"{API}/tasks/nope", headers=auth).status_code == 404


def test_start_task_and_progress_is_clamped(client, auth, task_id):
    tid = task_id("Check labels from farm B")
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"status": "in_progress"}).json()["status"] == "in_progress"
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"progress": 250}).json()["progress"] == 100


def test_progress_alone_starts_an_assigned_task(client, auth, task_id):
    tid = task_id("Prepare user test questions")
    d = client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"progress": 10}).json()
    assert d["status"] == "in_progress" and d["progress"] == 10


def test_student_cannot_approve_or_use_unknown_fields(client, auth, task_id):
    tid = task_id("Check labels from farm B")
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"status": "approved"}).status_code == 403
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"status": "submitted"}).status_code == 409
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"status": "banana"}).status_code == 422
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"title": "hacked"}).status_code == 422
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"assignedBy": "me"}).status_code == 422


def test_locked_tasks_cannot_change(client, auth, task_id):
    submitted = task_id("Write the bug list with screenshots")
    approved = task_id("Write the image labelling checklist")
    assert client.patch(f"{API}/tasks/{submitted}/status", headers=auth, json={"status": "in_progress"}).status_code == 409
    assert client.patch(f"{API}/tasks/{approved}/status", headers=auth, json={"progress": 10}).status_code == 409


def test_blocked_task_can_resume(client, auth, task_id):
    tid = task_id("Annotate 30 camera-trap images")
    assert client.patch(f"{API}/tasks/{tid}/status", headers=auth, json={"status": "in_progress"}).json()["status"] == "in_progress"


def test_submission_rules(client, auth, task_id):
    started = task_id("Label 50 new cattle images")
    not_started = task_id("Check labels from farm B")
    assert client.post(f"{API}/tasks/{started}/submissions", headers=auth, json={"note": "", "evidenceLinks": []}).status_code == 422
    assert client.post(f"{API}/tasks/{started}/submissions", headers=auth, json={"note": "Done with labels", "evidenceLinks": ["nolink"]}).status_code == 422
    assert client.post(f"{API}/tasks/{not_started}/submissions", headers=auth, json={"note": "Finished early", "evidenceLinks": []}).status_code == 409
    ok = client.post(f"{API}/tasks/{started}/submissions", headers=auth, json={"note": "Labelled all 50 images", "evidenceLinks": ["https://example.com/l"]})
    assert ok.status_code == 201
    d = ok.json()
    assert d["status"] == "submitted" and d["progress"] == 100 and len(d["submissions"]) == 1
    # locked now
    assert client.post(f"{API}/tasks/{started}/submissions", headers=auth, json={"note": "Again by mistake", "evidenceLinks": []}).status_code == 409
    assert len(client.get(f"{API}/tasks/{started}/submissions", headers=auth).json()) == 1


def test_resubmission_after_changes_requested(client, auth, task_id):
    tid = task_id("Test the energy chart with sample data")
    d = client.get(f"{API}/tasks/{tid}", headers=auth).json()
    assert d["status"] == "needs_changes" and d["reviews"][0]["decision"] == "needs_changes"
    again = client.post(f"{API}/tasks/{tid}/submissions", headers=auth, json={"note": "Added screenshots", "evidenceLinks": []}).json()
    assert [x["version"] for x in again["submissions"]] == [1, 2] and again["status"] == "submitted"


def test_comments(client, auth, task_id):
    tid = task_id("Label 50 new cattle images")
    d = client.post(f"{API}/tasks/{tid}/comments", headers=auth, json={"text": "  Started with farm A  "}).json()
    assert d["comments"][-1]["text"] == "Started with farm A" and d["comments"][-1]["authorRole"] == "student"
    assert client.post(f"{API}/tasks/{tid}/comments", headers=auth, json={"text": "   "}).status_code == 422
    assert client.post(f"{API}/tasks/{tid}/comments", headers=auth, json={"text": "x" * 1001}).status_code == 422


def test_milestones_and_projects(client, auth):
    ms = {m["title"]: m for m in client.get(f"{API}/milestones", headers=auth).json()}
    assert ms["Annotation guide agreed"]["reached"] is True and ms["Annotation guide agreed"]["progress"] == 100
    assert ms["Requirements gathering"]["progress"] == 0 and ms["Requirements gathering"]["reached"] is False
    projects = {p["id"]: p for p in client.get(f"{API}/projects", headers=auth).json()}
    assert set(projects) == {"sustainability-intelligence-dashboard", "elephant-mitigation", "dairycv", "humanoid-ai-farmer-assistant"}
    assert projects["dairycv"]["myRole"] == "Data collection and labelling" and projects["dairycv"]["mentors"] == ["Mentor 1"]
    detail = client.get(f"{API}/projects/dairycv", headers=auth).json()
    assert len(detail["milestones"]) == 2 and len(detail["tasks"]) == 4 and detail["team"]
