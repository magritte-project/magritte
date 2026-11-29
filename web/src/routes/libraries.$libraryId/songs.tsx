import { TAG_MAX_LENGTH } from "@magritte/api"
import {
    DEFAULT_LIBRARY_SONG_SORT_KEY,
    type LibrarySongInput,
    type LibrarySongSortKey,
} from "@magritte/sdk"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { useDebounce } from "@uidotdev/usehooks"
import { useInView } from "motion/react"
import { Fragment, useMemo, useRef } from "react"
import { z } from "zod"

import { librarySongs } from "@/api/keys/libraries"
import { readLibrarySongs } from "@/api/queries/libraries"
import type { Command } from "@/commands/base"
import FindBar from "@/components/chrome/FindBar"
import LibraryAlbumHeader from "@/components/library/LibraryAlbumHeader"
import LibrarySongList from "@/components/library/LibrarySongList"
import LibrarySongListEditSortOrderModal from "@/components/library/LibrarySongListEditSortOrderModal"
import LibrarySongListItem from "@/components/library/LibrarySongListItem"
import AppForm from "@/components/reusable/AppForm"
import CommandInputProvider from "@/contexts/providers/CommandInputProvider"
import CommandsProvider from "@/contexts/providers/CommandsProvider"
import useAPI from "@/hooks/apiHook"
import { useAppForm } from "@/hooks/formHook"
import usePlayer from "@/hooks/playerHook"
import usePlayingItem from "@/hooks/playingItemHook"
import usePresentation from "@/hooks/presentationHook"
import useQueryChangeEffect from "@/hooks/queryChangeEffectHook"
import useQueueContext from "@/hooks/queueContextHook"
import useSelection from "@/hooks/selectionHook"
import useStorageValue from "@/hooks/storageValueHook"
import { createSongPlayableItemId, songToPlayableItem } from "@/playback/items"
import LibraryQueue from "@/playback/queue/library"

export const Route = createFileRoute("/libraries/$libraryId/songs")({
    validateSearch: z.object({
        query: z.string().optional(),
        album_id: z.number().optional(),
        artist_id: z.number().optional(),
    }),
    component: function LibrarySongsComponent() {
        const { libraryId } = Route.useParams()
        const { query, album_id: albumId, artist_id: artistId } = Route.useSearch()
        const [sortBy, setSortBy] = useStorageValue("librarySongsSortOrder", () => [
            ...DEFAULT_LIBRARY_SONG_SORT_KEY,
        ])
        const navigate = Route.useNavigate()
        const api = useAPI()
        const { data: firstPage } = useSuspenseQuery(
            readLibrarySongs(api, {
                libraryId: Number(libraryId),
                query,
                albumId,
                artistId,
                sortBy,
            }),
        )
        const pageOffsets = useMemo(() => {
            const length = Math.ceil((firstPage.total - firstPage.limit) / firstPage.limit)
            return Array.from({ length }, (_, i) =>
                Math.min(firstPage.limit * (i + 1), firstPage.total),
            )
        }, [firstPage])

        const queueShardContext = useQueueContext()
        const player = usePlayer()
        const playingItem = usePlayingItem()

        const { selection, isSelected, toggle, clear } = useSelection()
        useQueryChangeEffect({ queryKey: librarySongs(Number(libraryId)) }, clear)
        const commandInputs = useMemo(() => {
            return Array.from(
                selection,
                (id) => ({ kind: "library.song", id }) satisfies LibrarySongInput,
            )
        }, [selection])

        const {
            input: oldSortOrder,
            present: presentEditSortOrder,
            dismiss: dismissEditSortOrder,
        } = usePresentation<LibrarySongSortKey[], readonly LibrarySongSortKey[]>()
        const commands = useMemo(
            () => [
                {
                    id: "library.songs.editSortOrder",
                    searchTerms: "library songs edit sort order",
                    requiredInputKinds: [],
                    highlightAvailability: false,
                    present: async () => ({
                        displayName: "library: songs: edit sort order",
                    }),
                    execute: async () => {
                        const oldSortOrder = sortBy ?? DEFAULT_LIBRARY_SONG_SORT_KEY
                        const newSortOrder = await presentEditSortOrder(oldSortOrder)
                        if (newSortOrder.every((newKey, index) => newKey === oldSortOrder[index])) {
                            return
                        }
                        setSortBy(newSortOrder)
                    },
                } satisfies Command,
            ],
            [presentEditSortOrder, sortBy, setSortBy],
        )

        const facetForm = useAppForm({
            defaultValues: {
                query,
            },
            onSubmit({ value }) {
                navigate({ search: (oldSearch) => ({ ...oldSearch, ...value }) })
            },
        })

        return (
            <CommandInputProvider value={commandInputs}>
                <CommandsProvider commands={commands}>
                    <div className="m-2 flex flex-col gap-md cursor-default">
                        {albumId && (
                            <LibraryAlbumHeader libraryId={Number(libraryId)} albumId={albumId} />
                        )}
                        <FindBar>
                            <AppForm form={facetForm} className="flex-1">
                                <facetForm.AppField
                                    name="query"
                                    validators={{
                                        onChange: z
                                            .string()
                                            .max(TAG_MAX_LENGTH, { error: "Query is too long" }),
                                    }}
                                >
                                    {(field) => (
                                        <field.SearchInputField
                                            autoFocus={true}
                                            className="w-full"
                                            placeholder={`Find in ${Intl.NumberFormat().format(firstPage.total)} songs...`}
                                        />
                                    )}
                                </facetForm.AppField>
                            </AppForm>
                        </FindBar>
                        <LibrarySongList>
                            {firstPage.items.map((song) => (
                                <LibrarySongListItem
                                    key={`songs[${song.id}]`}
                                    song={song}
                                    onClick={() =>
                                        player.replaceQueue({
                                            newQueue: new LibraryQueue(
                                                queueShardContext,
                                                firstPage,
                                                {
                                                    libraryId: Number(libraryId),
                                                    albumId,
                                                    artistId,
                                                    sortBy,
                                                },
                                            ),
                                            startingItem: songToPlayableItem(song),
                                            playNow: true,
                                        })
                                    }
                                    onKeyDown={() => {}}
                                    playing={playingItem?.id === createSongPlayableItemId(song.id)}
                                    selected={isSelected(song.id)}
                                    onToggleSelected={() => toggle(song.id)}
                                />
                            ))}
                            {pageOffsets.map((offset, index) => (
                                <SongPageFragment
                                    key={`songs.pages[${index}]`}
                                    sortBy={sortBy}
                                    isSelected={isSelected}
                                    toggle={toggle}
                                    offset={offset}
                                    limit={firstPage.limit}
                                />
                            ))}
                        </LibrarySongList>
                    </div>
                    {oldSortOrder && (
                        <LibrarySongListEditSortOrderModal
                            oldSortOrder={oldSortOrder}
                            onDismiss={dismissEditSortOrder}
                        />
                    )}
                </CommandsProvider>
            </CommandInputProvider>
        )
    },
})

interface SongPageFragmentProps {
    readonly sortBy: LibrarySongSortKey[]
    readonly query?: string
    readonly isSelected: (id: number) => boolean
    readonly toggle: (id: number) => void
    readonly offset: number
    readonly limit: number
}

function SongPageFragment({ sortBy, isSelected, toggle, offset, limit }: SongPageFragmentProps) {
    const { libraryId } = Route.useParams()
    const { query, album_id: albumId, artist_id: artistId } = Route.useSearch()

    const moreRef = useRef<HTMLTableRowElement | null>(null)
    const isMoreInView = useInView(moreRef)
    const enabled = useDebounce(isMoreInView, 300)

    const api = useAPI()
    const pageQuery = useQuery({
        ...readLibrarySongs(api, {
            libraryId: Number(libraryId),
            query,
            albumId,
            artistId,
            sortBy,
            offset,
        }),
        enabled,
    })

    const queueShardContext = useQueueContext()
    const player = usePlayer()
    const playingItem = usePlayingItem()

    return pageQuery.isSuccess ? (
        <Fragment>
            {pageQuery.data.items.map((song) => (
                <LibrarySongListItem
                    key={`songs[${song.id}]`}
                    song={song}
                    onClick={() =>
                        player.replaceQueue({
                            newQueue: new LibraryQueue(queueShardContext, pageQuery.data, {
                                libraryId: Number(libraryId),
                                albumId,
                                artistId,
                                sortBy,
                            }),
                            startingItem: songToPlayableItem(song),
                            playNow: true,
                        })
                    }
                    onKeyDown={() => {}}
                    playing={playingItem?.id === createSongPlayableItemId(song.id)}
                    selected={isSelected(song.id)}
                    onToggleSelected={() => toggle(song.id)}
                />
            ))}
        </Fragment>
    ) : (
        !pageQuery.isError && (
            <tr ref={moreRef}>
                <td>
                    <div style={{ minHeight: `calc(${limit} * var(--spacing) * 9)` }} />
                </td>
            </tr>
        )
    )
}
