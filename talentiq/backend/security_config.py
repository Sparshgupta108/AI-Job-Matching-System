"""Fail-fast checks for unsafe production configuration."""
import os


INSECURE_VALUES = {
    "",
    "talentiq-dev-change-me",
    "dev-secret-change-before-deploy",
    "replace-with-a-long-random-secret-before-deployment",
    "replace-with-a-different-long-random-secret-before-deployment",
}


def production_configuration_errors(env=None):
    """Return actionable errors; development remains easy to run locally."""
    values = os.environ if env is None else env
    if values.get("ENVIRONMENT", "development").lower() != "production":
        return []

    errors = []
    for key in ("JWT_SECRET", "AUTH_PEPPER"):
        value = values.get(key, "")
        if value in INSECURE_VALUES or len(value) < 32:
            errors.append(f"{key} must be a unique random value of at least 32 characters")

    if values.get("JWT_SECRET") == values.get("AUTH_PEPPER"):
        errors.append("JWT_SECRET and AUTH_PEPPER must be different values")

    database_url = values.get("DATABASE_URL", "sqlite:///./talentiq.db")
    if database_url.startswith("sqlite"):
        errors.append("DATABASE_URL must use a managed production database, not SQLite")

    origins = [origin.strip() for origin in values.get("CORS_ORIGINS", "").split(",") if origin.strip()]
    if not origins or "*" in origins:
        errors.append("CORS_ORIGINS must list explicit trusted origins; wildcard is not allowed")

    return errors


def validate_production_configuration():
    errors = production_configuration_errors()
    if errors:
        raise RuntimeError("Unsafe production configuration: " + "; ".join(errors))
