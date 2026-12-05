import type { AlbumRead } from "@magritte/api"
import { Link } from "@tanstack/react-router"

import ArtworkImage from "@/components/reusable/ArtworkImage"
import ThemedCheckbox from "@/components/theme/ThemedCheckbox"

export interface LibraryAlbumListItemProps extends Omit<
    React.LiHTMLAttributes<HTMLLIElement>,
    "children"
> {
    readonly libraryId: string
    readonly artistId: number | undefined
    readonly album: AlbumRead
    readonly selected?: boolean
    readonly onToggleSelected?: () => void
}

export default function LibraryAlbumListItem({
    libraryId,
    artistId,
    album,
    selected,
    onToggleSelected,
    ...rest
}: LibraryAlbumListItemProps) {
    return (
        <li {...rest}>
            <Link
                to="/libraries/$libraryId/songs"
                params={{ libraryId }}
                search={{
                    artist_id: artistId,
                    album_id: album.id,
                }}
                title={album.title}
                className="flex flex-col gap-sm"
            >
                <ArtworkImage
                    className="aspect-square w-full shadow-md"
                    artworks={album.artworks}
                    itemTitle={album.title}
                    accessory={
                        <ThemedCheckbox
                            className="absolute left-2 bottom-2"
                            name={`albums[${album.id}]`}
                            checked={selected}
                            onChange={onToggleSelected}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={selected ? "Deselect Album" : "Select Album"}
                        />
                    }
                />
                <div className="flex flex-col gap-xs">
                    <span className="text-sm font-bold truncate" title={album.title}>
                        {album.title}
                    </span>
                    <span className="text-xs truncate" title={album.artist_name ?? "--"}>
                        {album.artist_name ?? "--"}
                    </span>
                </div>
            </Link>
        </li>
    )
}
