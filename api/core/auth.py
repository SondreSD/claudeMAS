"""Decode the SWA-injected `x-ms-client-principal` header.

SWA Easy Auth attaches a base64-encoded JSON principal to every authenticated
request. Endpoints behind `/api/*` (already gated by `staticwebapp.config.json`)
can rely on it being present in production. Locally, the header is absent —
gate behind `REQUIRE_AUTH` for dev convenience.
"""
from __future__ import annotations

import base64
import json
from typing import Optional

import azure.functions as func
from pydantic import BaseModel

from .settings import settings


class ClientPrincipal(BaseModel):
    identityProvider: str
    userId: str
    userDetails: str
    userRoles: list[str] = []


def get_principal(req: func.HttpRequest) -> Optional[ClientPrincipal]:
    raw = req.headers.get("x-ms-client-principal")
    if not raw:
        return None
    try:
        decoded = base64.b64decode(raw).decode("utf-8")
        return ClientPrincipal.model_validate(json.loads(decoded))
    except (ValueError, TypeError):
        return None


def require_principal(req: func.HttpRequest) -> Optional[ClientPrincipal]:
    """Return the principal, or None if anonymous and auth is required."""
    principal = get_principal(req)
    if principal is None and settings.require_auth:
        return None
    return principal
