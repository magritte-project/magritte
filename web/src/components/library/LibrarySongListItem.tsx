import type { SongRead } from "@magritte/api"
import { WaveformIcon } from "@phosphor-icons/react"
import classNames from "classnames"

import ArtworkImage from "@/components/reusable/ArtworkImage"
import PlayableItemDetails from "@/components/reusable/PlayableItemDetails"
import ThemedCheckbox from "@/components/theme/ThemedCheckbox"
import { formatDuration } from "@/utilities/duration"

export interface LibrarySongListItemProps extends Omit<
    React.LiHTMLAttributes<HTMLLIElement>,
    "children"
> {
    readonly song: SongRead
    readonly playing?: boolean
    readonly selected?: boolean
    readonly onToggleSelected?: () => void
}

export default function LibrarySongListItem({
    song,
    playing,
    selected,
    onToggleSelected,
    className,
    ...rest
}: LibrarySongListItemProps) {
    return (
        <li
            className={classNames(
                "bg-secondary odd:bg-inherit hover:bg-key-subtle rounded-li",
                "flex items-center gap-lg px-md py-sm",
                "cursor-pointer",
                className,
            )}
            {...rest}
        >
            <div className="relative flex items-center justify-center">
                <ThemedCheckbox
                    name={`songs[${song.id}]`}
                    checked={selected}
                    onChange={onToggleSelected}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={selected ? "Deselect Song" : "Select Song"}
                />
                {playing && !selected && (
                    <WaveformIcon
                        className="absolute top-1/2 left-1/2 -translate-1/2 pointer-events-none text-key"
                        aria-label="Playing"
                    />
                )}
            </div>
            <ArtworkImage
                className="aspect-square w-8"
                artworks={song.artworks}
                itemTitle={song.title}
            />
            <div className="flex-1 flex flex-col">
                <PlayableItemDetails
                    treatment="medium"
                    title={song.title}
                    collection={song.album_title}
                    creator={song.album_artist}
                />
            </div>
            <div className="text-sm">{formatDuration(song.end_time - (song.start_time ?? 0))}</div>
        </li>
    )
}
