import { TAG_MAX_LENGTH } from "@magritte/api"
import type { LibraryArtistInput } from "@magritte/sdk"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useDebounce } from "@uidotdev/usehooks"
import { useInView } from "motion/react"
import { Fragment, useMemo, useRef } from "react"
import { z } from "zod"

import { libraryArtists } from "@/api/keys/libraries"
import { readLibraryArtists } from "@/api/queries/libraries"
import FindBar from "@/components/chrome/FindBar"
import LibraryArtistCollationDropdown from "@/components/library/LibraryArtistCollationDropdown"
import LibraryArtistList from "@/components/library/LibraryArtistList"
import LibraryArtistListItem from "@/components/library/LibraryArtistListItem"
import AppForm from "@/components/reusable/AppForm"
import CommandInputProvider from "@/contexts/providers/CommandInputProvider"
import useAPI from "@/hooks/apiHook"
import { useAppForm } from "@/hooks/formHook"
import useQueryChangeEffect from "@/hooks/queryChangeEffectHook"
import useSelection from "@/hooks/selectionHook"

export const Route = createFileRoute("/libraries/$libraryId/artists")({
    validateSearch: z.object({
        query: z.string().optional(),
    }),
    component: function LibraryArtistsComponent() {
        const { libraryId } = Route.useParams()
        const { query } = Route.useSearch()
        const navigate = useNavigate({ from: Route.fullPath })
        const api = useAPI()
        const { data: firstPage } = useSuspenseQuery(
            readLibraryArtists(api, {
                libraryId: Number(libraryId),
                query,
            }),
        )
        const pageOffsets = useMemo(() => {
            const length = Math.ceil((firstPage.total - firstPage.limit) / firstPage.limit)
            return Array.from({ length }, (_, i) =>
                Math.min(firstPage.limit * (i + 1), firstPage.total),
            )
        }, [firstPage])

        const { selection, isSelected, toggle, clear } = useSelection()
        useQueryChangeEffect({ queryKey: libraryArtists(Number(libraryId)) }, clear)
        const commandInputs = useMemo(() => {
            return Array.from(
                selection,
                (id) => ({ kind: "library.artist", id }) satisfies LibraryArtistInput,
            )
        }, [selection])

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
                <div className="m-2 flex flex-col gap-md">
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
                                        className="w-full"
                                        placeholder={`Find in ${Intl.NumberFormat().format(firstPage.total)} artists...`}
                                    />
                                )}
                            </facetForm.AppField>
                        </AppForm>
                    </FindBar>
                    {!query && <LibraryArtistCollationDropdown libraryId={Number(libraryId)} />}
                    <LibraryArtistList>
                        {firstPage.items.map((artist, index) => (
                            <LibraryArtistListItem
                                key={`artist[${artist.id}]`}
                                id={`artist-${index}`}
                                libraryId={libraryId}
                                artist={artist}
                                selected={isSelected(artist.id)}
                                onToggleSelected={() => toggle(artist.id)}
                            />
                        ))}
                        {pageOffsets.map((offset, index) => (
                            <ArtistPageFragment
                                key={`artists.pages[${index}]`}
                                isSelected={isSelected}
                                toggle={toggle}
                                offset={offset}
                                limit={firstPage.limit}
                            />
                        ))}
                    </LibraryArtistList>
                </div>
            </CommandInputProvider>
        )
    },
})

interface ArtistPageFragmentProps {
    readonly isSelected: (id: number) => boolean
    readonly toggle: (id: number) => void
    readonly offset: number
    readonly limit: number
}

function ArtistPageFragment({ isSelected, toggle, offset, limit }: ArtistPageFragmentProps) {
    const { libraryId } = Route.useParams()
    const { query } = Route.useSearch()

    const moreRef = useRef<HTMLLIElement | null>(null)
    const isMoreInView = useInView(moreRef)
    const enabled = useDebounce(isMoreInView, 300)

    const api = useAPI()
    const pageQuery = useQuery({
        ...readLibraryArtists(api, {
            libraryId: Number(libraryId),
            query,
            offset,
        }),
        enabled,
    })

    return pageQuery.isSuccess ? (
        <Fragment>
            {pageQuery.data.items.map((artist, index) => (
                <LibraryArtistListItem
                    key={`artist[${artist.id}]`}
                    id={`artist-${offset + index}`}
                    libraryId={libraryId}
                    artist={artist}
                    selected={isSelected(artist.id)}
                    onToggleSelected={() => toggle(artist.id)}
                />
            ))}
        </Fragment>
    ) : (
        !pageQuery.isError && (
            <li ref={moreRef}>
                {Array.from({ length: limit }).map((_, index) => (
                    <div
                        key={`more[${index}]`}
                        id={`artist-${offset + index}`}
                        className="px-md py-1 h-9"
                    />
                ))}
            </li>
        )
    )
}
