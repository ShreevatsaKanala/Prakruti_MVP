from __future__ import annotations

from pydantic import BaseModel, Field


class GeoPlaceResponse(BaseModel):
    name: str
    latitude: float
    longitude: float
    district: str | None = None
    taluk: str | None = None
    state: str | None = None
    country: str | None = None
    source: str


class GeocodeResponse(BaseModel):
    query: str
    places: list[GeoPlaceResponse] = Field(default_factory=list)


class PincodeOfficeResponse(BaseModel):
    pincode: str
    office: str
    district: str | None = None
    taluk: str | None = None
    state: str | None = None
    block: str | None = None


class PincodeResponse(BaseModel):
    pincode: str
    offices: list[PincodeOfficeResponse] = Field(default_factory=list)
