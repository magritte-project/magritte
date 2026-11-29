import classNames from "classnames"

export type LibrarySongListProps = React.HTMLAttributes<HTMLOListElement>

export default function LibrarySongList({ className, ...rest }: LibrarySongListProps) {
    return <ol className={classNames("flex flex-col gap-sm", className)} {...rest} />
}
