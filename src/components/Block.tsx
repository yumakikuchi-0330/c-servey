import { Suspense, type ReactNode } from "react"
import { Card, CardContent, type SxProps, type Theme } from "@mui/material"
import Progress from "@/components/Progress.tsx"


type Props = {
    children: ReactNode
    sx?: SxProps<Theme>
}

export default function Block({ children, sx }: Props) {

    return (
        <Card
            sx={{ ...sx }}
        >
            <Suspense
                fallback={<Progress />}
            >
                <CardContent
                    sx={{
                        px: 3,
                        height: "100%",
                    }}
                >
                    {children}
                </CardContent>
            </Suspense>
        </Card>
    )
}
