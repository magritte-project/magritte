import {
    closestCenter,
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core"
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { MenuButton } from "@headlessui/react"
import { DEFAULT_LIBRARY_SONG_SORT_KEY, type LibrarySongSortKey } from "@magritte/sdk"
import {
    ArrowCounterClockwiseIcon,
    DotsSixVerticalIcon,
    PlusIcon,
    SortAscendingIcon,
    SortDescendingIcon,
    TrashIcon,
} from "@phosphor-icons/react"
import classNames from "classnames"
import { useCallback, useMemo, useState } from "react"

import ModalHeader from "@/components/chrome/ModalHeader"
import Modal from "@/components/reusable/Modal"
import SortableListItem from "@/components/reusable/SortableListItem"
import ThemedPopUpMenu from "@/components/theme/ThemedPopUpMenu"
import ThemedSubtleButton from "@/components/theme/ThemedSubtleButton"
import DismissContextProvider from "@/contexts/providers/DismissContextProvider"
import { getKey, isAscending, reverseOrder } from "@/utilities/sorting"

const KEYS = [
    "artist_name",
    "album_title",
    "title",
    "album_artist",
    "composer",
    "genre",
    "release_date",
    "track_number",
    "track_total",
    "disc_number",
    "disc_total",
    "rating",
    "bpm",
    "grouping",
] as const

type SongKey = (typeof KEYS)[number]

const KEY_LABELS: Record<SongKey, string> = {
    artist_name: "Artist",
    album_title: "Album",
    title: "Title",
    album_artist: "Album Artist",
    composer: "Composer",
    genre: "Genre",
    release_date: "Release Date",
    track_number: "Track Number",
    track_total: "Track Total",
    disc_number: "Disc Number",
    disc_total: "Disc Total",
    rating: "Rating",
    bpm: "BPM",
    grouping: "Grouping",
}

export interface LibrarySongListEditSortOrderModalProps {
    readonly oldSortOrder: readonly LibrarySongSortKey[]
    readonly onDismiss: (newOrder: LibrarySongSortKey[]) => void
}

export default function LibrarySongListEditSortOrderModal({
    oldSortOrder,
    onDismiss,
}: LibrarySongListEditSortOrderModalProps) {
    const [sortOrder, setSortOrder] = useState(() => [...oldSortOrder])
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 10,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    )

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event

        if (over && active.id !== over.id) {
            setSortOrder((order) => {
                const oldIndex = order.indexOf(active.id as LibrarySongSortKey)
                const newIndex = order.indexOf(over.id as LibrarySongSortKey)

                return arrayMove(order, oldIndex, newIndex)
            })
        }
    }, [])

    const handleRemove = useCallback((key: LibrarySongSortKey) => {
        setSortOrder((order) => order.filter((k) => k !== key))
    }, [])

    const handleReverse = useCallback((key: LibrarySongSortKey) => {
        setSortOrder((order) => {
            const newOrder = [...order]
            const toReplace = newOrder.indexOf(key)
            newOrder[toReplace] = reverseOrder(key)
            return newOrder
        })
    }, [])

    const availableKeys = useMemo(() => {
        const availableKeys = new Set<SongKey>(KEYS)
        for (const key of sortOrder) {
            availableKeys.delete(getKey(key))
        }
        return Array.from(availableKeys)
    }, [sortOrder])

    const handleReset = useCallback(() => {
        setSortOrder([...DEFAULT_LIBRARY_SONG_SORT_KEY])
    }, [])

    const handleDismiss = useCallback(() => {
        onDismiss(sortOrder)
    }, [sortOrder, onDismiss])

    return (
        <DismissContextProvider value={handleDismiss}>
            <Modal className="min-w-80 w-100">
                <ModalHeader
                    supplementaryEnd={
                        <>
                            <ThemedSubtleButton
                                type="button"
                                onClick={handleReset}
                                title="Reset to default"
                            >
                                <ArrowCounterClockwiseIcon />
                            </ThemedSubtleButton>
                            <ThemedPopUpMenu
                                anchor="bottom end"
                                button={
                                    <ThemedSubtleButton
                                        buttonComponent={MenuButton}
                                        className="gap-sm!"
                                        title="Add column"
                                    >
                                        <PlusIcon />
                                    </ThemedSubtleButton>
                                }
                                items={availableKeys.map((availableKey) => ({
                                    key: availableKey,
                                    label: KEY_LABELS[availableKey],
                                    onClick: () => {
                                        setSortOrder((order) => [...order, `+${availableKey}`])
                                    },
                                }))}
                            />
                        </>
                    }
                >
                    Edit Sort Order
                </ModalHeader>
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext items={sortOrder} strategy={verticalListSortingStrategy}>
                        <ol className="flex flex-col gap-sm">
                            {sortOrder.map((key) => (
                                <SortableListItem
                                    key={key}
                                    id={key}
                                    className={classNames(
                                        "bg-secondary odd:bg-inherit hover:bg-key-subtle rounded-li",
                                        "flex items-center gap-lg px-md py-sm",
                                        "cursor-grab active:cursor-grabbing",
                                    )}
                                >
                                    <DotsSixVerticalIcon
                                        className="text-placeholder"
                                        weight="bold"
                                        aria-label="Reorderable"
                                    />
                                    <span className="flex-1 text-sm truncate">
                                        {KEY_LABELS[getKey(key)]}
                                    </span>
                                    <ThemedSubtleButton
                                        className="bg-tertiary active:bg-tertiary-active-active"
                                        onClick={() => handleReverse(key)}
                                        title="Reverse"
                                    >
                                        {isAscending(key) ? (
                                            <SortAscendingIcon aria-label="Ascending" />
                                        ) : (
                                            <SortDescendingIcon aria-label="Descending" />
                                        )}
                                    </ThemedSubtleButton>
                                    <ThemedSubtleButton
                                        className="bg-tertiary active:bg-tertiary-active-active"
                                        onClick={() => handleRemove(key)}
                                        title="Remove"
                                    >
                                        <TrashIcon />
                                    </ThemedSubtleButton>
                                </SortableListItem>
                            ))}
                        </ol>
                    </SortableContext>
                </DndContext>
            </Modal>
        </DismissContextProvider>
    )
}
