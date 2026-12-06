import type { ReadUsersAdminUsersAdminAllGetData } from "../dist"
import {
    createArtwork,
    createLibrary,
    createLibraryPermission,
    createSource,
    deleteArtwork,
    deleteExtension,
    deleteLibraryAlbum,
    deleteLibraryArtist,
    deleteLibraryIgnoredResource,
    deleteLibraryPermission,
    deleteLibrarySong,
    deleteNotification,
    deleteSource,
    deleteUserAdmin,
    importExtension,
    ingestExistingSongs,
    ingestFiles,
    ingestPlaybackEvents,
    ingestSongs,
    installExtension,
    markAllNotificationsRead,
    readAllSources,
    readAvailableExtension,
    readAvailableExtensions,
    readFilesPreflight,
    readInstalledExtensions,
    readInstanceStatus,
    readLibraries,
    readLibrary,
    readLibraryAlbum,
    readLibraryAlbums,
    readLibraryArtist,
    readLibraryArtists,
    readLibraryArtistsCollation,
    readLibraryHomeSubpaths,
    readLibraryIgnoredResources,
    readLibraryPermissions,
    readLibrarySong,
    readLibrarySongs,
    readMe,
    readNotification,
    readNotifications,
    readSourceChanges,
    readUser,
    readUserAdmin,
    readUsers,
    readUsersAdmin,
    requestSyncLibrary,
    resetPassword,
    resetPasswordComplete,
    signIn,
    signUp,
    streamUserEventsPreflight,
    uninstallExtension,
    updateArtwork,
    updateExtension,
    updateLibrary,
    updateLibraryAlbum,
    updateLibraryArtist,
    updateLibraryPermission,
    updateLibrarySong,
    updateMe,
    updateNotification,
    updateSource,
    updateUserAdmin,
    verifyEmail,
    type AlbumRead,
    type AlbumUpdate,
    type ArtistRead,
    type ArtistUpdate,
    type ArtworkCreate,
    type ArtworkRead,
    type ArtworkUpdate,
    type BodySignIn,
    type BulkIngestExistingSongs,
    type BulkIngestSongs,
    type CompleteResetPassword,
    type DeleteLibrarySongData,
    type ExtensionImportAdmin,
    type ExtensionRead,
    type IngestPlaybackEvent,
    type InstanceStatusRead,
    type LibraryCollationMarkRead,
    type LibraryCreate,
    type LibraryHomePathRead,
    type LibraryMediaReadAlbumRead,
    type LibraryMediaReadArtistRead,
    type LibraryMediaReadExtensionRead,
    type LibraryMediaReadLibraryIgnoredResourceRead,
    type LibraryMediaReadSongRead,
    type LibraryMediaReadSourceRead,
    type LibraryPermissionCreate,
    type LibraryPermissionRead,
    type LibraryPermissionUpdate,
    type LibraryRead,
    type LibraryUpdate,
    type NotificationRead,
    type NotificationsRead,
    type NotificationUpdate,
    type OperationResult,
    type PlaybackEventIngestResult,
    type ReadAllSourcesData,
    type ReadAvailableExtensionsData,
    type ReadInstalledExtensionsData,
    type ReadLibraryAlbumsData,
    type ReadLibraryArtistsData,
    type ReadLibraryHomeSubpathsData,
    type ReadLibraryIgnoredResourcesData,
    type ReadLibrarySongsData,
    type ReadNotificationsData,
    type ReadSourceChangesData,
    type ReadUsersData,
    type ResetPassword,
    type SignUp,
    type SongRead,
    type SongUpdate,
    type SourceChangesRead,
    type SourceCreate,
    type SourceRead,
    type SourceUpdate,
    type Token,
    type UserAdminRead,
    type UserAdminsRead,
    type UserAdminUpdate,
    type UserEventPreflight,
    type UserFileAccessPreflight,
    type UserProfileMeRead,
    type UserProfileMeUpdate,
    type UserProfileRead,
    type UserProfilesRead,
} from "./openapi"
import { createClient, type Client } from "./openapi/client"
import type { UserSessionManager } from "./userSession"

export type ReadLibrarySongsSortBy = NonNullable<ReadLibrarySongsData["query"]>["sort_by"]

export type APIClientEvent = { type: "unauthorized" }

export interface APIClientOptions {
    readonly baseUrl: string
    readonly userSessionManager: UserSessionManager
}

export class APIClient {
    private readonly options: { throwOnError: true; client: Client }
    private readonly subscribers: ((event: APIClientEvent) => void)[]

    constructor({ baseUrl, userSessionManager }: APIClientOptions) {
        const client = createClient({
            baseUrl,
            auth: () => userSessionManager.session?.accessToken,
        })
        const subscribers: ((event: APIClientEvent) => void)[] = []
        client.interceptors.response.use(async (response) => {
            if (!response.ok) {
                if (response.status === 401) {
                    userSessionManager.replaceSession(null)
                    for (const subscriber of this.subscribers.slice()) {
                        try {
                            subscriber({ type: "unauthorized" })
                        } catch (error) {
                            console.error(
                                `*** Unhandled error in API client event subscriber`,
                                error,
                            )
                        }
                    }
                }

                let message = `${response.status}: ${response.statusText}`

                try {
                    const errorResponse = await response.json()
                    const detail = errorResponse.detail
                    message += ": "
                    if (Array.isArray(detail)) {
                        message += detail
                            .filter(
                                (detail) =>
                                    typeof detail === "object" &&
                                    detail !== null &&
                                    "msg" in detail,
                            )
                            .map((detail) => String(detail.msg))
                            .join("\n")
                    } else {
                        message += String(detail)
                    }
                } catch (e) {
                    console.warn(
                        `Could not include detail for error response, reason: ${String(e)}`,
                    )
                }

                throw new Error(message)
            }
            return response
        })
        this.options = { throwOnError: true, client }
        this.subscribers = subscribers
    }

    // -- API Client Events -- //

    subscribe(subscriber: (event: APIClientEvent) => void): () => void {
        this.subscribers.push(subscriber)
        return () => {
            const toRemove = this.subscribers.indexOf(subscriber)
            if (toRemove !== -1) {
                this.subscribers.splice(toRemove, 1)
            }
        }
    }

    // -- Instance Status -- //

    /** Access the instance status of the API, fetching it if it's not already loaded */
    async instanceStatus(): Promise<InstanceStatusRead> {
        return await readInstanceStatus(this.options)
    }

    // -- Root Routes -- //

    async signUp(body: SignUp): Promise<UserProfileMeRead> {
        return await signUp({ ...this.options, body })
    }

    async signIn(body: BodySignIn): Promise<Token> {
        return await signIn({ ...this.options, body })
    }

    async verifyEmail(token: string): Promise<OperationResult> {
        return await verifyEmail({ ...this.options, query: { token } })
    }

    async resetPassword(body: ResetPassword): Promise<OperationResult> {
        return await resetPassword({ ...this.options, body })
    }

    async resetPasswordComplete(body: CompleteResetPassword): Promise<OperationResult> {
        return await resetPasswordComplete({ ...this.options, body })
    }

    // -- User Routes -- //

    async readMe(): Promise<UserProfileMeRead> {
        return await readMe(this.options)
    }

    async updateMe(body: UserProfileMeUpdate): Promise<UserProfileMeRead> {
        return await updateMe({ ...this.options, body })
    }

    async readNotifications(query?: ReadNotificationsData["query"]): Promise<NotificationsRead> {
        return await readNotifications({ ...this.options, query })
    }

    async readNotification(notification_id: number): Promise<NotificationRead> {
        return await readNotification({
            ...this.options,
            path: { notification_id },
        })
    }

    async updateNotification(
        notification_id: number,
        body: NotificationUpdate,
    ): Promise<NotificationRead> {
        return await updateNotification({
            ...this.options,
            path: { notification_id },
            body,
        })
    }

    async deleteNotification(notification_id: number): Promise<OperationResult> {
        return await deleteNotification({
            ...this.options,
            path: { notification_id },
        })
    }

    async markAllNotificationsRead(): Promise<OperationResult> {
        return await markAllNotificationsRead(this.options)
    }

    async streamUserEventsPreflight(): Promise<UserEventPreflight> {
        return await streamUserEventsPreflight(this.options)
    }

    async readUser(id_or_username: number | string): Promise<UserProfileRead> {
        return await readUser({
            ...this.options,
            path: { id_or_username: String(id_or_username) },
        })
    }

    async readAllUsers(query?: ReadUsersData["query"]): Promise<UserProfilesRead> {
        return await readUsers({ ...this.options, query })
    }

    async readUserAdmin(id_or_username: number | string): Promise<UserAdminRead> {
        return await readUserAdmin({
            ...this.options,
            path: { id_or_username: String(id_or_username) },
        })
    }

    async readAllUsersAdmin(
        query?: ReadUsersAdminUsersAdminAllGetData["query"],
    ): Promise<UserAdminsRead> {
        return await readUsersAdmin({ ...this.options, query })
    }

    async updateUserAdmin(user_id: number, body: UserAdminUpdate): Promise<UserAdminRead> {
        return await updateUserAdmin({
            ...this.options,
            path: { user_id },
            body,
        })
    }

    async deleteUserAdmin(user_id: number): Promise<OperationResult> {
        return await deleteUserAdmin({
            ...this.options,
            path: { user_id },
        })
    }

    async readFilesPreflight(): Promise<UserFileAccessPreflight> {
        return await readFilesPreflight(this.options)
    }

    // -- Library Routes -- //

    async readLibraries(): Promise<readonly LibraryRead[]> {
        return await readLibraries(this.options)
    }

    async readLibraryHomeSubpaths(
        query: ReadLibraryHomeSubpathsData["query"],
    ): Promise<LibraryHomePathRead> {
        return await readLibraryHomeSubpaths({ ...this.options, query })
    }

    async createLibrary(body: LibraryCreate): Promise<LibraryRead> {
        return await createLibrary({ ...this.options, body })
    }

    async updateLibrary(library_id: number, body: LibraryUpdate): Promise<LibraryRead> {
        return await updateLibrary({
            ...this.options,
            path: { library_id },
            body,
        })
    }

    async readLibrary(library_id: number): Promise<LibraryRead> {
        return await readLibrary({ ...this.options, path: { library_id } })
    }

    async readLibraryPermissions(library_id: number): Promise<readonly LibraryPermissionRead[]> {
        return await readLibraryPermissions({
            ...this.options,
            path: { library_id },
        })
    }

    async createLibraryPermission(
        library_id: number,
        body: LibraryPermissionCreate,
    ): Promise<LibraryPermissionRead> {
        return await createLibraryPermission({
            ...this.options,
            path: { library_id },
            body,
        })
    }

    async updateLibraryPermission(
        library_id: number,
        user_id: number,
        body: LibraryPermissionUpdate,
    ): Promise<LibraryPermissionRead> {
        return await updateLibraryPermission({
            ...this.options,
            path: { library_id, user_id },
            body,
        })
    }

    async deleteLibraryPermission(library_id: number, user_id: number): Promise<OperationResult> {
        return await deleteLibraryPermission({
            ...this.options,
            path: { library_id, user_id },
        })
    }

    async readLibraryIgnoredResources(
        library_id: number,
        query?: ReadLibraryIgnoredResourcesData["query"],
    ): Promise<LibraryMediaReadLibraryIgnoredResourceRead> {
        return await readLibraryIgnoredResources({
            ...this.options,
            path: { library_id },
            query,
        })
    }

    async deleteLibraryIgnoredResource(
        library_id: number,
        ignored_resource_id: number,
    ): Promise<OperationResult> {
        return await deleteLibraryIgnoredResource({
            ...this.options,
            path: { library_id, ignored_resource_id },
        })
    }

    async updateLibraryAlbum(
        library_id: number,
        album_id: number,
        body: AlbumUpdate,
    ): Promise<AlbumRead> {
        return await updateLibraryAlbum({
            ...this.options,
            path: { library_id, album_id },
            body,
        })
    }

    async deleteLibraryAlbum(library_id: number, album_id: number): Promise<void> {
        await deleteLibraryAlbum({
            ...this.options,
            path: { library_id, album_id },
        })
    }

    async readLibraryAlbum(library_id: number, album_id: number): Promise<AlbumRead> {
        return await readLibraryAlbum({
            ...this.options,
            path: { library_id, album_id },
        })
    }

    async readLibraryAlbums(
        library_id: number,
        query?: ReadLibraryAlbumsData["query"],
    ): Promise<LibraryMediaReadAlbumRead> {
        return await readLibraryAlbums({
            ...this.options,
            path: { library_id },
            query,
        })
    }

    async updateLibraryArtist(
        library_id: number,
        artist_id: number,
        body: ArtistUpdate,
    ): Promise<ArtistRead> {
        return await updateLibraryArtist({
            ...this.options,
            path: { library_id, artist_id },
            body,
        })
    }

    async deleteLibraryArtist(library_id: number, artist_id: number): Promise<void> {
        await deleteLibraryArtist({
            ...this.options,
            path: { library_id, artist_id },
        })
    }

    async readLibraryArtist(library_id: number, artist_id: number): Promise<ArtistRead> {
        return await readLibraryArtist({
            ...this.options,
            path: { library_id, artist_id },
        })
    }

    async readLibraryArtistsCollation(library_id: number): Promise<LibraryCollationMarkRead[]> {
        return await readLibraryArtistsCollation({
            ...this.options,
            path: { library_id },
        })
    }

    async readLibraryArtists(
        library_id: number,
        query?: ReadLibraryArtistsData["query"],
    ): Promise<LibraryMediaReadArtistRead> {
        return await readLibraryArtists({
            ...this.options,
            path: { library_id },
            query,
        })
    }

    async updateLibrarySong(
        library_id: number,
        song_id: number,
        body: SongUpdate,
    ): Promise<SongRead> {
        return await updateLibrarySong({
            ...this.options,
            path: { library_id, song_id },
            body,
        })
    }

    async deleteLibrarySong(
        library_id: number,
        song_id: number,
        query?: DeleteLibrarySongData["query"],
    ): Promise<void> {
        await deleteLibrarySong({
            ...this.options,
            path: { library_id, song_id },
            query,
        })
    }

    async readLibrarySong(library_id: number, song_id: number): Promise<SongRead> {
        return await readLibrarySong({
            ...this.options,
            path: { library_id, song_id },
        })
    }

    async readLibrarySongs(
        library_id: number,
        query?: ReadLibrarySongsData["query"],
    ): Promise<LibraryMediaReadSongRead> {
        return await readLibrarySongs({
            ...this.options,
            path: { library_id },
            query,
        })
    }

    // -- Artwork Routes -- //

    async createArtwork(body: ArtworkCreate): Promise<ArtworkRead> {
        return await createArtwork({ ...this.options, body })
    }

    async updateArtwork(artwork_id: number, body: ArtworkUpdate): Promise<ArtworkRead> {
        return await updateArtwork({
            ...this.options,
            path: { artwork_id },
            body,
        })
    }

    async deleteArtwork(artwork_id: number): Promise<void> {
        await deleteArtwork({ ...this.options, path: { artwork_id } })
    }

    // -- Source Routes -- //

    async readAllSources(query?: ReadAllSourcesData["query"]): Promise<LibraryMediaReadSourceRead> {
        return await readAllSources({ ...this.options, query })
    }

    async createSource(body: SourceCreate): Promise<SourceRead> {
        return await createSource({ ...this.options, body })
    }

    async updateSource(source_id: number, body: SourceUpdate): Promise<SourceRead> {
        return await updateSource({
            ...this.options,
            path: { source_id },
            body,
        })
    }

    async deleteSource(source_id: number): Promise<void> {
        await deleteSource({ ...this.options, path: { source_id } })
    }

    async readSourceChanges(query: ReadSourceChangesData["query"]): Promise<SourceChangesRead> {
        return await readSourceChanges({ ...this.options, query })
    }

    // -- Playback Event Routes -- //

    async ingestPlaybackEvents(body: IngestPlaybackEvent[]): Promise<PlaybackEventIngestResult> {
        return await ingestPlaybackEvents({
            ...this.options,
            body,
        })
    }

    // -- Ingestion Routes -- //

    async ingestFiles(library_id: number, files: Array<Blob | File>): Promise<OperationResult> {
        return await ingestFiles({
            ...this.options,
            path: { library_id },
            body: { files },
        })
    }

    async ingestSongs(library_id: number, body: BulkIngestSongs): Promise<readonly SongRead[]> {
        return await ingestSongs({
            ...this.options,
            path: { library_id },
            body,
        })
    }

    async ingestExistingSongs(
        library_id: number,
        body: BulkIngestExistingSongs,
    ): Promise<readonly SongRead[]> {
        return await ingestExistingSongs({
            ...this.options,
            path: { library_id },
            body,
        })
    }

    async requestSyncLibrary(library_id: number): Promise<OperationResult> {
        return await requestSyncLibrary({
            ...this.options,
            path: { library_id },
        })
    }

    // -- Extension Routes -- //

    async importExtension(body: ExtensionImportAdmin): Promise<OperationResult> {
        return await importExtension({ ...this.options, body })
    }

    async updateExtension(extension_id: number): Promise<OperationResult> {
        return await updateExtension({
            ...this.options,
            path: { extension_id },
        })
    }

    async deleteExtension(extension_id: number): Promise<OperationResult> {
        return await deleteExtension({
            ...this.options,
            path: { extension_id },
        })
    }

    async readAvailableExtensions(
        query?: ReadAvailableExtensionsData["query"],
    ): Promise<LibraryMediaReadExtensionRead> {
        return await readAvailableExtensions({ ...this.options, query })
    }

    async readAvailableExtension(extension_id: number): Promise<ExtensionRead> {
        return await readAvailableExtension({
            ...this.options,
            path: { extension_id },
        })
    }

    async installExtension(extension_id: number): Promise<OperationResult> {
        return await installExtension({
            ...this.options,
            path: { extension_id },
        })
    }

    async uninstallExtension(extension_id: number): Promise<OperationResult> {
        return await uninstallExtension({
            ...this.options,
            path: { extension_id },
        })
    }

    async readInstalledExtensions(
        query?: ReadInstalledExtensionsData["query"],
    ): Promise<LibraryMediaReadExtensionRead> {
        return await readInstalledExtensions({ ...this.options, query })
    }
}
