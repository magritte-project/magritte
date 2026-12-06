import random

import pytest
import pytest_asyncio
from faker import Faker
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession

from conftest import AuthFixture
from magritte.model import Artist, Library


@pytest_asyncio.fixture
async def throwaway_artist(
    client: TestClient,
    admin_auth: AuthFixture,
    faker: Faker,
) -> int:
    session = admin_auth.sign_in()

    response = client.post(
        "/libraries/2/ingest/songs",
        json={
            "songs": [
                {
                    "artist_name": faker.name(),
                    "album_title": None,
                    "artworks": [],
                    "sources": [],
                    "start_time": 0,
                    "end_time": 0,
                    "title": faker.sentence(nb_words=3),
                    "album_artist": None,
                    "composer": None,
                    "genre": None,
                    "release_date": None,
                    "track_number": 1,
                    "track_total": 10,
                    "disc_number": 1,
                    "disc_total": 1,
                    "lyrics": None,
                    "rating": None,
                    "bpm": None,
                    "comment": "throwaway_artist",
                    "grouping": None,
                    "mcn": None,
                    "isrc": None,
                    "music_brainz_release_id": None,
                    "music_brainz_recording_id": None,
                },
            ],
        },
        headers={"Authorization": f"Bearer {session.access_token}"},
    )
    assert response.status_code == 200
    return response.json()[0].get("artist_id")


class TestReadLibraryArtist:
    @pytest.mark.asyncio
    async def test_read(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
        throwaway_artist: int,
    ):
        session = admin_auth.sign_in()

        response = client.get(
            f"/libraries/2/artists/{throwaway_artist}",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        response_json = response.json()
        assert response.status_code == 200
        assert response_json.get("id") == throwaway_artist

    @pytest.mark.asyncio
    async def test_requires_library_permission(
        self,
        client: TestClient,
        fresh_admin_auth: AuthFixture,
        throwaway_artist: int,
    ):
        session = fresh_admin_auth.sign_in()

        response = client.get(
            f"/libraries/2/artists/{throwaway_artist}",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_library_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.get(
            "/libraries/99999999/artists/9999999",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_artist_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.get(
            "/libraries/2/artists/9999999",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Artist not found"


class TestUpdateLibraryArtist:
    @pytest.mark.asyncio
    async def test_update(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
        throwaway_artist: int,
    ):
        session = admin_auth.sign_in()

        response = client.patch(
            f"/libraries/2/artists/{throwaway_artist}",
            json={"name": "I am the greatest of all time"},
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        response_json = response.json()
        assert response.status_code == 200
        assert response_json.get("name") == "I am the greatest of all time"

    @pytest.mark.asyncio
    async def test_requires_library_edit_permission(
        self,
        client: TestClient,
        fresh_admin_auth: AuthFixture,
        throwaway_artist: int,
    ):
        session = fresh_admin_auth.sign_in()

        response = client.patch(
            f"/libraries/2/artists/{throwaway_artist}",
            json={},
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_library_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.patch(
            "/libraries/99999999/artists/9999999",
            json={},
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_artist_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.patch(
            "/libraries/2/artists/9999999",
            json={},
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Artist not found"


class TestDeleteLibraryArtist:
    @pytest.mark.asyncio
    async def test_delete(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
        throwaway_artist: int,
    ):
        session = admin_auth.sign_in()

        response = client.delete(
            f"/libraries/2/artists/{throwaway_artist}",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_requires_library_remove_permission(
        self,
        client: TestClient,
        fresh_admin_auth: AuthFixture,
        throwaway_artist: int,
    ):
        session = fresh_admin_auth.sign_in()

        response = client.delete(
            f"/libraries/2/artists/{throwaway_artist}",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_library_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.delete(
            "/libraries/99999999/artists/9999999",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_artist_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.delete(
            "/libraries/2/artists/9999999",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Artist not found"


class TestReadLibraryArtistsCollation:
    @pytest.mark.asyncio
    async def test_read(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
        db_session: AsyncSession,
        faker: Faker,
    ):
        # Before, seed a library for the artists
        throwaway_library = Library(
            name=faker.name(),
            home_path=None,
            users=[await admin_auth.sqlmodel],
        )
        db_session.add(throwaway_library)
        await db_session.flush()
        throwaway_library_id = throwaway_library.id

        # Before, seed artists with simple alphabetical names
        throwaway_artists = [
            Artist(
                name="AAA",
                libraries=[throwaway_library],
            ),
            Artist(
                name="ABC",
                libraries=[throwaway_library],
            ),
            Artist(
                name="BBB",
                libraries=[throwaway_library],
            ),
            Artist(
                name="BCD",
                libraries=[throwaway_library],
            ),
            Artist(
                name="WXY",
                libraries=[throwaway_library],
            ),
            Artist(
                name="WZZ",
                libraries=[throwaway_library],
            ),
        ]
        # NOTE: We shuffle here to ensure the route's query does not accidentally
        #       depend on the insertion order to return the correct results.
        random.shuffle(throwaway_artists)
        db_session.add_all(throwaway_artists)
        await db_session.commit()

        session = admin_auth.sign_in()

        response = client.get(
            f"/libraries/{throwaway_library_id}/artists/collation",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        response_json = response.json()
        assert response.status_code == 200

        assert len(response_json) == 3
        assert response_json[0].get("character") == "A"
        assert response_json[0].get("offset") == 0
        assert response_json[1].get("character") == "B"
        assert response_json[1].get("offset") == 2
        assert response_json[2].get("character") == "W"
        assert response_json[2].get("offset") == 4

    @pytest.mark.asyncio
    async def test_requires_library_permission(
        self,
        client: TestClient,
        fresh_admin_auth: AuthFixture,
    ):
        session = fresh_admin_auth.sign_in()

        response = client.get(
            "/libraries/2/artists/collation",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"

    @pytest.mark.asyncio
    async def test_requires_library_to_exist(
        self,
        client: TestClient,
        admin_auth: AuthFixture,
    ):
        session = admin_auth.sign_in()

        response = client.get(
            "/libraries/99999999/artists/collation",
            headers={"Authorization": f"Bearer {session.access_token}"},
        )
        assert response.status_code == 404
        assert response.json().get("detail") == "Library not found"
