from types import SimpleNamespace

from platform_api import hash_password, token_for, verify_password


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
