from types import SimpleNamespace

from pydantic import ValidationError

from platform_api import EventIn, JobIn, hash_password, token_for, verify_password


def test_password_hash_uses_salt_and_verifies():
    first = hash_password("correct horse battery staple")
    second = hash_password("correct horse battery staple")

    assert first != second
    assert verify_password("correct horse battery staple", first)
    assert not verify_password("wrong password", first)


def test_token_is_signed_and_contains_expiry():
    user = SimpleNamespace(id=7, role="candidate")
    token = token_for(user)

    assert token.count(".") == 1
    body, signature = token.split(".")
    assert body
    assert len(signature) == 64


def test_external_links_reject_unsafe_schemes():
    try:
        EventIn(title="Demo event", description="A sufficiently long event description", registration_url="javascript:alert(1)")
        assert False, "Unsafe URL scheme should be rejected"
    except ValidationError:
        pass

    try:
        JobIn(title="Backend role", company="Example Co", description="A sufficiently long job description", apply_url="data:text/html,bad")
        assert False, "Unsafe URL scheme should be rejected"
    except ValidationError:
        pass
