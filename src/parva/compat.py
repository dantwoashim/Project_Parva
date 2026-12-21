"""Compatibility for the public service only. Keep the package independent of the archive."""

import re

import httpx
from fastapi import FastAPI, HTTPException, Request, Response

ORIGIN = "https://project-parva-public-demo.onrender.com"
PUBLIC = {
    "GET": re.compile(
        r"/(?:v3/api/(?:policy|calendar/(?:today|convert|validate-bs-date|dual-month|panchanga)"
        r"|festivals(?:/on-date/[0-9-]+|/[\w-]+)?|muhurta/calendar|enterprise/(?:fiscal-year|bs-months)/\d+"
        r"|feeds/(?:all\.ics|next))|v4/api/future-bs/(?:capabilities|methodology|forecast/\d+)"
        r"|v5/api/calendar-model-risk/capabilities)"
    ),
    "POST": re.compile(
        r"/v3/api/(?:calendar/bs-to-gregorian|temporal/compass|muhurta/heatmap|enterprise/business-days"
        r"|compliance/(?:evaluate-date|add-working-days))"
    ),
}


async def forward(request: Request) -> Response:
    path = request.url.path
    if not PUBLIC[request.method].fullmatch(path):
        raise HTTPException(404, "Unknown archived endpoint")
    payload = bytearray()
    async for chunk in request.stream():
        payload.extend(chunk)
        if len(payload) > 1048576:
            raise HTTPException(413, "Request too large")
    headers = {k: v for k, v in request.headers.items() if k in {"accept", "content-type"}}
    url = httpx.URL(ORIGIN + path).copy_with(query=request.scope["query_string"] or None)
    try:
        async with httpx.AsyncClient(timeout=75) as client:
            result = await client.request(request.method, url, content=bytes(payload), headers=headers)
    except httpx.HTTPError:
        raise HTTPException(503, "Archived service unavailable") from None
    allowed = {"content-type", "content-disposition", "cache-control", "retry-after", "etag", "last-modified"}
    return Response(
        result.content, result.status_code, headers={k: v for k, v in result.headers.items() if k in allowed}
    )


def mount(app: FastAPI) -> None:
    for prefix in ("v3", "v4", "v5"):
        app.add_api_route(f"/{prefix}/api/{{path:path}}", forward, methods=["GET", "POST"], include_in_schema=False)
