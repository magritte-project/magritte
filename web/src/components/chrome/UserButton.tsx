import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useCallback } from "react"

import { readUserProfile } from "@/api/queries/users"
import ThemedSubtleButton from "@/components/theme/ThemedSubtleButton"
import useAPI from "@/hooks/apiHook"
import useUserSession from "@/hooks/userSessionHook"

export default function UserButton() {
    const { isSignedIn } = useUserSession()
    const navigate = useNavigate()
    const api = useAPI()
    const meQuery = useQuery(readUserProfile(api, isSignedIn))

    const handleClick = useCallback(() => {
        navigate({ to: "/settings" })
    }, [navigate])

    return (
        <ThemedSubtleButton type="button" onClick={handleClick}>
            {meQuery?.data?.preferred_name || meQuery?.data?.username || "Me"}
        </ThemedSubtleButton>
    )
}
