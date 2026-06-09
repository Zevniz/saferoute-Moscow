import pytest
from fastapi import HTTPException

from app.schemas.routing import SearchResult
from app.services.search import local_landmark_matches, merge_ranked_results, reverse_place, search_places


def test_kremlin_landmark_is_ranked_as_canonical_moscow_poi():
    matches = local_landmark_matches("Кремль", 5)

    assert matches[0].id == "landmark:moscow-kremlin"
    assert matches[0].label == "Московский Кремль, Москва"
    assert matches[0].kind == "landmark"


def test_ranked_result_merge_keeps_order_and_deduplicates():
    primary = [
        SearchResult(id="a", label="A", lat=55.7, lon=37.6),
        SearchResult(id="b", label="B", lat=55.7, lon=37.6),
    ]
    secondary = [
        SearchResult(id="a", label="A duplicate", lat=55.7, lon=37.6),
        SearchResult(id="c", label="C", lat=55.7, lon=37.6),
    ]

    merged = merge_ranked_results(primary, secondary, 3)

    assert [item.id for item in merged] == ["a", "b", "c"]


def test_search_skips_photon_features_with_non_numeric_coordinates(monkeypatch):
    def fake_fetch_dependency_json(*args, **kwargs):
        return (
            {
                "features": [
                    {"geometry": {"coordinates": ["bad", 55.75]}, "properties": {"name": "Broken"}},
                    {"geometry": {"coordinates": [37.62, 55.75]}, "properties": {"name": "Valid", "osm_id": "valid-1"}},
                ]
            },
            1.0,
            "http://photon.test",
        )

    monkeypatch.setattr("app.services.search.fetch_dependency_json", fake_fetch_dependency_json)

    results = search_places("valid", 5)

    assert [result.id for result in results] == ["valid-1"]


def test_search_ignores_invalid_photon_extent(monkeypatch):
    def fake_fetch_dependency_json(*args, **kwargs):
        return (
            {
                "features": [
                    {
                        "geometry": {"coordinates": [37.62, 55.75]},
                        "properties": {"name": "Valid", "osm_id": "valid-1", "extent": [37.6, "bad", 37.7, 55.8]},
                    }
                ]
            },
            1.0,
            "http://photon.test",
        )

    monkeypatch.setattr("app.services.search.fetch_dependency_json", fake_fetch_dependency_json)

    results = search_places("valid", 5)

    assert len(results) == 1
    assert results[0].bbox is None


def test_reverse_skips_invalid_feature_and_returns_next_valid_result(monkeypatch):
    def fake_fetch_dependency_json(*args, **kwargs):
        return (
            {
                "features": [
                    {"geometry": {"coordinates": ["bad", 55.75]}, "properties": {"name": "Broken"}},
                    {"geometry": {"coordinates": [37.62, 55.75]}, "properties": {"name": "Valid", "osm_id": "valid-1"}},
                ]
            },
            1.0,
            "http://photon.test",
        )

    monkeypatch.setattr("app.services.search.fetch_dependency_json", fake_fetch_dependency_json)

    result = reverse_place(55.75, 37.62)

    assert result.id == "valid-1"
    assert result.source == "photon"


def test_reverse_returns_404_when_photon_has_only_invalid_features(monkeypatch):
    def fake_fetch_dependency_json(*args, **kwargs):
        return (
            {"features": [{"geometry": {"coordinates": ["bad", 55.75]}, "properties": {"name": "Broken"}}]},
            1.0,
            "http://photon.test",
        )

    monkeypatch.setattr("app.services.search.fetch_dependency_json", fake_fetch_dependency_json)

    with pytest.raises(HTTPException) as exc_info:
        reverse_place(55.75, 37.62)

    assert exc_info.value.status_code == 404
