import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { useQuery } from "@tanstack/react-query"
import { useCallback } from "react"

import { readLibraryArtistsCollation } from "@/api/queries/libraries"
import ThemedSubtleButton from "@/components/theme/ThemedSubtleButton"
import useAPI from "@/hooks/apiHook"

export interface LibraryArtistCollationDropdownProps {
    readonly libraryId: number
}

export default function LibraryArtistCollationDropdown({
    libraryId,
}: LibraryArtistCollationDropdownProps) {
    return (
        <div className="fixed top-header right-lg">
            <Popover className="relative">
                <ThemedSubtleButton
                    buttonComponent={PopoverButton}
                    className="flex items-center gap-sm relative group text-sm"
                >
                    ABC <CaretDownIcon />
                </ThemedSubtleButton>
                <PopoverPanel
                    anchor="bottom end"
                    className="w-2xs bg-secondary rounded-panel shadow-sm"
                >
                    <LibraryArtistCollationList libraryId={libraryId} />
                </PopoverPanel>
            </Popover>
        </div>
    )
}

interface LibraryArtistCollationListProps {
    readonly libraryId: number
}

function LibraryArtistCollationList({ libraryId }: LibraryArtistCollationListProps) {
    const api = useAPI()
    const collationQuery = useQuery(readLibraryArtistsCollation(api, Number(libraryId)))

    const handleScrollTo = useCallback((offset: number) => {
        const artistItem = document.getElementById(`artist-${offset}`)
        if (artistItem === null) {
            return
        }
        const container = artistItem.closest<HTMLElement>(".router-scroll-to-top")
        const header = container?.querySelector<HTMLElement>("header")
        if (container && header) {
            artistItem.scrollIntoView({ behavior: "instant", block: "start", inline: "start" })
            container.scrollBy({ top: -header.getBoundingClientRect().height })
        } else {
            artistItem.scrollIntoView({ behavior: "instant", block: "center", inline: "start" })
        }
    }, [])

    if (!collationQuery.isSuccess) {
        return null
    }

    return (
        <ol className="grid grid-cols-4 gap-sm">
            {collationQuery.data.map((mark) => (
                <li key={`${mark.character}-${mark.offset}`}>
                    <PopoverButton
                        className="p-sm w-full text-center cursor-pointer"
                        onClick={() => handleScrollTo(mark.offset)}
                    >
                        {mark.character}
                    </PopoverButton>
                </li>
            ))}
        </ol>
    )
}
