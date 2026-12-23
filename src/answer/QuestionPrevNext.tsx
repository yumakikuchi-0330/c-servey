import { Button, Stack } from "@mui/material"
import { Link } from "react-router"
import { useQuestionNavigation } from "@/types/hook.ts"

export default function QuestionPrevNext() {
    const { prevId, nextId } = useQuestionNavigation()
    return (
        <Stack
            direction="row"
            sx={{
                columnGap: 1,
            }}
        >
            <Button
                variant="outlined"
                component={Link}
                to="."
                state={{ questionId: prevId }}
                disabled={prevId == null}
                sx={{
                    width: 90,
                    height: 36,
                }}
            >
                前の設問
            </Button>
            <Button
                variant="outlined"
                component={Link}
                to="."
                state={{ questionId: nextId }}
                disabled={nextId == null}
                sx={{
                    width: 90,
                    height: 36,
                }}
            >
                次の設問
            </Button>
        </Stack>
    )
}
