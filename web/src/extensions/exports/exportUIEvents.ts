import type { UIEvents, UIEventsKeyPress } from "@magritte/sdk"

import { HotKeyDispatcher } from "@/commands/hotKeyDispatcher"

export function exportUIEvents(hotKeyDispatcher: HotKeyDispatcher): UIEvents {
    const metaKey = hotKeyDispatcher.modifierKey === "meta"
    const ctrlKey = hotKeyDispatcher.modifierKey === "ctrl"
    const shiftKey = false
    const meaningfulKeyPresses: readonly UIEventsKeyPress[] = [
        { key: "ArrowLeft", metaKey, ctrlKey, shiftKey },
        { key: "ArrowRight", metaKey, ctrlKey, shiftKey },
        { key: "ArrowUp", metaKey, ctrlKey, shiftKey },
        { key: "ArrowDown", metaKey, ctrlKey, shiftKey },
        { key: "k", metaKey, ctrlKey, shiftKey },
    ]
    return {
        getMeaningfulKeyPresses: async () => meaningfulKeyPresses,
        forwardKeyPress: async (events) => {
            for (const event of events) {
                if (
                    !meaningfulKeyPresses.some(
                        (candidate) =>
                            event.key === candidate.key &&
                            event.metaKey === candidate.metaKey &&
                            event.ctrlKey === candidate.ctrlKey &&
                            event.shiftKey === candidate.shiftKey,
                    )
                ) {
                    console.debug("*** Discarding forwarded key press from extension", event)
                    continue
                }
                hotKeyDispatcher.dispatch(event)
            }
        },
    }
}
