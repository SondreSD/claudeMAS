"""HTTP endpoints for the claudeMAS portal.

All routes are mounted under `/api/*` by the Static Web App's BYOF link.
SWA handles auth at the edge and injects `x-ms-client-principal` on every
request that reaches us.
"""
from __future__ import annotations

import logging

import azure.functions as func

from core.auth import require_principal
from core.errors import json_response, server_error, unauthorized
from data.lake import list_containers

app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)


@app.route(route="health", methods=["GET"])
def health(_req: func.HttpRequest) -> func.HttpResponse:
    return json_response({"status": "ok", "service": "claudemas-api"})


@app.route(route="me", methods=["GET"])
def me(req: func.HttpRequest) -> func.HttpResponse:
    principal = require_principal(req)
    if principal is None:
        return unauthorized()
    return json_response(principal.model_dump())


@app.route(route="lake/containers", methods=["GET"])
def lake_containers(req: func.HttpRequest) -> func.HttpResponse:
    principal = require_principal(req)
    if principal is None:
        return unauthorized()
    try:
        containers = list_containers()
        return json_response({"containers": [c.model_dump() for c in containers]})
    except Exception as e:
        logging.exception("lake/containers failed")
        return server_error(str(e))
