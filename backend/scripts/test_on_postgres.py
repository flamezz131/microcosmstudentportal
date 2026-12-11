"""Run the migration and every test against a real PostgreSQL (embedded, no Docker needed).
Setup: pip install pixeltable-pgserver   Run: python scripts/test_on_postgres.py"""
import os, subprocess, sys, tempfile, pathlib
import pixeltable_pgserver as pgserver
d = pathlib.Path(tempfile.mkdtemp())/"pg"
srv = pgserver.get_server(d, cleanup_mode='stop')
host = str(d)
url = f"postgresql+psycopg2://postgres:@/postgres?host={host}"
env = {**os.environ, "DATABASE_URL": url, "DEMO_MODE": "true"}
def run(*cmd, e=env):
    r = subprocess.run(cmd, env=e, cwd=(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")), capture_output=True, text=True)
    print("$", " ".join(cmd), "->", r.returncode); print((r.stdout+r.stderr)[-900:])
    return r.returncode
rc = 0
rc |= run("alembic", "upgrade", "head")
rc |= run("alembic", "check")
rc |= run("python", "-m", "app.seed")
print(srv.psql("select typname from pg_type where typtype='e' order by 1;"))
rc |= run("alembic", "downgrade", "base")
print(srv.psql("select count(*) as enums_left from pg_type where typtype='e';"))
rc |= run("alembic", "upgrade", "head")
rc |= run("python", "-m", "pytest", "-q", "-x", e={**env, "TEST_DATABASE_URL": url})
srv.cleanup()
sys.exit(rc)
