import os
import tempfile

# Must be set before the app (and its settings / DB engine) is imported
_db = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ.update(
    DATABASE_URL=f"sqlite:///{_db}",
    JWT_SECRET="test-secret-that-is-long-enough-for-hs256",
    FIRST_ADMIN_EMAIL="admin@uni.edu",
    FIRST_ADMIN_PASSWORD="adminpass123",
    SIGNUP_ENABLED="true",
    ALLOWED_EMAIL_DOMAIN="uni.edu",
    INTERNAL_API_KEY="test-internal-key",
)

import pytest
from fastapi.testclient import TestClient

from src.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c
