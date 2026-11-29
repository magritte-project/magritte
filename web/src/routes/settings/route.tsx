import {
    FilesIcon,
    GearIcon,
    PaletteIcon,
    PuzzlePieceIcon,
    SignOutIcon,
    UsersThreeIcon,
} from "@phosphor-icons/react"
import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr"
import { createFileRoute, Outlet } from "@tanstack/react-router"
import { useCallback } from "react"

import PrimaryDetail from "@/components/chrome/PrimaryDetail"
import AsyncButton from "@/components/reusable/AsyncButton"
import ThemedContentUnavailable from "@/components/theme/ThemedContentUnavailable"
import ThemedSidebarItemLabel from "@/components/theme/ThemedSidebarItemLabel"
import ThemedSidebarItemLink from "@/components/theme/ThemedSidebarItemLabelThemedSidebarItemLink"
import ThemedSidebarSectionHeader from "@/components/theme/ThemedSidebarSectionHeader"
import useNotificationCenter from "@/hooks/notificationCenterHook"
import useUserSession from "@/hooks/userSessionHook"

export const Route = createFileRoute("/settings")({
    component: function Settings() {
        const userSession = useUserSession()
        const notificationCenter = useNotificationCenter()
        const handleSignOut = useCallback(async () => {
            const confirmed = await notificationCenter.confirm({
                title: "Are you sure you want to sign out?",
                message: "You can sign back in at a later time.",
                confirmButtonLabel: "Sign Out",
                destructive: true,
            })
            if (!confirmed) {
                return
            }
            await userSession.signOut()
        }, [notificationCenter, userSession])

        return (
            <>
                <PrimaryDetail
                    title="Settings"
                    navigation={
                        <>
                            <ThemedSidebarSectionHeader>User</ThemedSidebarSectionHeader>
                            <ThemedSidebarItemLink
                                icon={GearIcon}
                                label="General"
                                to="/settings/user/general"
                            />
                            <ThemedSidebarItemLink
                                icon={PuzzlePieceIcon}
                                label="Extensions"
                                to="/settings/user/extensions"
                            />
                            <ThemedSidebarItemLink
                                icon={PaletteIcon}
                                label="Theme"
                                to="/settings/user/theme"
                            />
                            <ThemedSidebarItemLink
                                icon={FilesIcon}
                                label="Downloads"
                                to="/settings/user/downloads"
                            />
                            <ThemedSidebarSectionHeader>Magritte</ThemedSidebarSectionHeader>
                            <ThemedSidebarItemLink
                                icon={WarningCircleIcon}
                                label="About"
                                to="/settings/about"
                            />
                            {userSession.current?.scopes.includes("admin") && (
                                <>
                                    <ThemedSidebarSectionHeader>Admin</ThemedSidebarSectionHeader>
                                    <ThemedSidebarItemLink
                                        icon={GearIcon}
                                        label="Manage Extensions"
                                        to="/settings/admin/extensions"
                                    />
                                    <ThemedSidebarItemLink
                                        icon={UsersThreeIcon}
                                        label="Manage Users"
                                        to="/settings/admin/users"
                                    />
                                </>
                            )}
                            <ThemedSidebarSectionHeader>Session</ThemedSidebarSectionHeader>
                            <AsyncButton
                                type="button"
                                className="cursor-pointer"
                                onClick={handleSignOut}
                            >
                                <ThemedSidebarItemLabel
                                    isActive={false}
                                    icon={SignOutIcon}
                                    label="Sign Out"
                                />
                            </AsyncButton>
                        </>
                    }
                >
                    <Outlet />
                </PrimaryDetail>
            </>
        )
    },
    pendingComponent() {
        return <ThemedContentUnavailable />
    },
    errorComponent({ error, reset }) {
        return <ThemedContentUnavailable error={error} onRetry={reset} />
    },
})
