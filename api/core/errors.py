import json
import azure.functions as func


def json_response(body: dict | list, status: int = 200) -> func.HttpResponse:
    return func.HttpResponse(
        body=json.dumps(body),
        status_code=status,
        mimetype="application/json",
    )


def unauthorized() -> func.HttpResponse:
    return json_response({"error": "unauthorized"}, status=401)


def bad_request(message: str) -> func.HttpResponse:
    return json_response({"error": "bad_request", "message": message}, status=400)


def not_found(message: str = "not found") -> func.HttpResponse:
    return json_response({"error": "not_found", "message": message}, status=404)


def server_error(message: str = "internal error") -> func.HttpResponse:
    return json_response({"error": "internal_error", "message": message}, status=500)
