from security_config import production_configuration_errors, validate_production_configuration
import pytest


def valid_production_env():
    return {
        "ENVIRONMENT": "production",
        "JWT_SECRET": "j" * 48,
        "AUTH_PEPPER": "p" * 48,
        "DATABASE_URL": "postgresql://user:pass@db.example/talentiq",
        "CORS_ORIGINS": "https://talentiq.example,https://www.talentiq.example",
    }


def test_development_defaults_remain_usable():
    assert production_configuration_errors({"ENVIRONMENT": "development"}) == []


def test_valid_production_configuration_has_no_errors():
    assert production_configuration_errors(valid_production_env()) == []


@pytest.mark.parametrize("key,value", [
    ("JWT_SECRET", "dev-secret-change-before-deploy"),
    ("AUTH_PEPPER", "short"),
    ("DATABASE_URL", "sqlite:///./talentiq.db"),
    ("CORS_ORIGINS", "*"),
    ("CORS_ORIGINS", ""),
])
def test_unsafe_production_settings_are_rejected(key, value):
    env = valid_production_env()
    env[key] = value
    assert production_configuration_errors(env)


def test_production_secrets_must_be_different():
    env = valid_production_env()
    env["AUTH_PEPPER"] = env["JWT_SECRET"]
    assert any("must be different" in error for error in production_configuration_errors(env))


def test_startup_guard_raises_for_unsafe_production(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("JWT_SECRET", "dev-secret-change-before-deploy")
    monkeypatch.setenv("AUTH_PEPPER", "p" * 48)
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:pass@db.example/talentiq")
    monkeypatch.setenv("CORS_ORIGINS", "https://talentiq.example")
    with pytest.raises(RuntimeError, match="Unsafe production configuration"):
        validate_production_configuration()
