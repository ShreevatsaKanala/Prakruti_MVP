from __future__ import annotations

from fastapi import APIRouter, Depends, Query, Response, status

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.providers.geocoding import geocode_place
from app.providers.india_post import lookup_pincode
from app.schemas.location import GeocodeResponse, GeoPlaceResponse, PincodeOfficeResponse, PincodeResponse

router = APIRouter()


@router.get("/geocode", status_code=status.HTTP_200_OK, response_model=GeocodeResponse)
def geocode(
    q: str = Query(..., min_length=2, max_length=120),
    _user: tuple = Depends(get_current_user),
) -> GeocodeResponse:
    places = geocode_place(q)
    return GeocodeResponse(
        query=q,
        places=[
            GeoPlaceResponse(
                name=place.name,
                latitude=place.latitude,
                longitude=place.longitude,
                district=place.district,
                taluk=place.taluk,
                state=place.state,
                country=place.country,
                source=place.source,
            )
            for place in places
        ],
    )


@router.get("/pincode/{pin}", status_code=status.HTTP_200_OK, response_model=PincodeResponse)
def pincode_lookup(
    pin: str,
    _user: tuple = Depends(get_current_user),
) -> PincodeResponse:
    offices = lookup_pincode(pin)
    return PincodeResponse(
        pincode="".join(ch for ch in pin if ch.isdigit()),
        offices=[
            PincodeOfficeResponse(
                pincode=office.pincode,
                office=office.office,
                district=office.district,
                taluk=office.taluk,
                state=office.state,
                block=office.block,
            )
            for office in offices
        ],
    )


@router.get("/map-static")
def map_static(
    lat: float = Query(...),
    lon: float = Query(...),
    _user: tuple = Depends(get_current_user),
) -> Response:
    import httpx

    from app.providers.geocoding import USER_AGENT

    key = settings.maptiler_api_key
    if not key:
        return Response(status_code=status.HTTP_503_SERVICE_UNAVAILABLE)
    url = f"https://api.maptiler.com/maps/satellite/static/{lon},{lat},14/640x360.jpg"
    try:
        with httpx.Client(timeout=settings.provider_http_timeout_seconds + 10) as client:
            upstream = client.get(url, params={"key": key}, headers={"User-Agent": USER_AGENT})
        if upstream.status_code != 200:
            return Response(status_code=status.HTTP_502_BAD_GATEWAY)
        return Response(content=upstream.content, media_type="image/jpeg")
    except httpx.HTTPError:
        return Response(status_code=status.HTTP_502_BAD_GATEWAY)


@router.get("/map-tiles/{z}/{x}/{y}")
def map_tile(
    z: int,
    x: int,
    y: int,
    _user: tuple = Depends(get_current_user),
) -> Response:
    import httpx

    from app.providers.geocoding import USER_AGENT

    if z < 0 or z > 22 or x < 0 or y < 0 or y >= (1 << z) or x >= (1 << z):
        return Response(status_code=status.HTTP_400_BAD_REQUEST)
    key = settings.maptiler_api_key
    if not key:
        return Response(status_code=status.HTTP_503_SERVICE_UNAVAILABLE)
    url = f"https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg"
    try:
        with httpx.Client(timeout=settings.provider_http_timeout_seconds + 10) as client:
            upstream = client.get(url, params={"key": key}, headers={"User-Agent": USER_AGENT})
        if upstream.status_code != 200:
            return Response(status_code=status.HTTP_502_BAD_GATEWAY)
        return Response(
            content=upstream.content,
            media_type="image/jpeg",
            headers={"Cache-Control": "public, max-age=86400"},
        )
    except httpx.HTTPError:
        return Response(status_code=status.HTTP_502_BAD_GATEWAY)
