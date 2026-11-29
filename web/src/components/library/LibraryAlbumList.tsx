import classNames from "classnames"

export type LibraryAlbumListProps = React.HTMLAttributes<HTMLOListElement>

export default function LibraryAlbumList({ className, ...rest }: LibraryAlbumListProps) {
    return (
        <ol
            className={classNames(
                "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-xl px-lg",
                className,
            )}
            {...rest}
        />
    )
}
