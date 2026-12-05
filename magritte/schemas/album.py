from typing import TYPE_CHECKING, Annotated, final

from pydantic import BaseModel, Field

from magritte.schemas.artwork import ArtworkRead
from magritte.schemas.base import TAG_MAX_LENGTH, PaginatedQuery

if TYPE_CHECKING:
    from magritte.model.album import Album


class AlbumUpdate(BaseModel):
    title: Annotated[str | None, Field(max_length=TAG_MAX_LENGTH)] = None
    artist_id: int | None = None


class AlbumRead(BaseModel):
    id: int
    title: str
    artist_id: int | None
    artist_name: str | None
    artworks: list[ArtworkRead] = Field(
        default_factory=lambda: [],
        description="The artworks of this album",
    )

    @final
    @staticmethod
    async def from_sqlmodel(model: "Album") -> "AlbumRead":
        artist = await model.awaitable_attrs.artist
        return AlbumRead(
            **model.model_dump(),
            artist_name=artist.name if artist else None,
            artworks=[
                ArtworkRead(**artwork.model_dump())
                for artwork in await model.all_artworks
            ],
        )


class AlbumQuery(PaginatedQuery):
    query: Annotated[
        str | None,
        Field(
            max_length=TAG_MAX_LENGTH,
            description="Query string to filter the albums by",
        ),
    ] = None
    artist_id: Annotated[
        int | None,
        Field(
            description="ID of the artist to filter the songs by",
        ),
    ] = None
