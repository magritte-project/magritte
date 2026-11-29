import { motion } from "motion/react"
import type { ReactNode } from "react"

const TREATMENTS = {
    large: { titleClassName: "font-medium", subtitleClassName: "text-sm truncate" },
    medium: { titleClassName: "font-medium text-sm", subtitleClassName: "text-xs truncate" },
} as const

export type PlayableItemDetailsTreatment = keyof typeof TREATMENTS

export interface PlayableItemDetailsProps {
    readonly treatment: PlayableItemDetailsTreatment
    readonly title?: ReactNode
    readonly creator?: ReactNode
    readonly collection?: ReactNode
    readonly placeholder?: ReactNode
}

export default function PlayableItemDetails({
    treatment,
    title,
    creator,
    collection,
    placeholder = "--",
}: PlayableItemDetailsProps) {
    const { titleClassName, subtitleClassName } = TREATMENTS[treatment]
    return (
        <>
            <motion.div key="playableItemTitle" layout className={titleClassName}>
                {title ?? placeholder}
            </motion.div>
            <motion.div key="playableItemSubtitle" layout className={subtitleClassName}>
                {collection ?? placeholder} <span className="text-on-secondary">by</span>{" "}
                {creator ?? placeholder}
            </motion.div>
        </>
    )
}
