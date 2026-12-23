// ============================================================
// answer/QuestionPrevNext.tsx : 「前の設問」「次の設問」ボタン
// 押すと同じ URL（/answer）のまま、location の state に移動先の設問 ID を入れて画面を切り替える。
//   ボタン → state.questionId が変わる → hook.ts の useQuestionId が新しい ID を返す
//   → useQuestion が新しい設問を返す → Answer.tsx が再描画される
// ブラウザの「戻る」で前の設問に戻れるのは、移動のたびに履歴が積まれるため。
// ============================================================

import { Button, Stack } from "@mui/material"
import { Link } from "react-router"
import { useQuestionNavigation } from "@/types/hook.ts"

export default function QuestionPrevNext() {
    // 今の設問の前後の設問 ID（例: "B1/Q1"）。先頭・末尾で前後がなければ undefined
    const { prevId, nextId } = useQuestionNavigation()
    return (
        <Stack
            direction="row"
            sx={{
                columnGap: 1,
            }}
        >
            {/* component={Link} で、MUI の Button の見た目のまま react-router のリンクとして動かす。
                to="." は「今の URL のまま」、state はページに渡す見えないデータ（URL には出ない） */}
            <Button
                variant="outlined"
                component={Link}
                to="."
                state={{ questionId: prevId }}
                disabled={prevId == null} // 前の設問がない（最初の設問）ときは押せない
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
                disabled={nextId == null} // 次の設問がない（最後の設問）ときは押せない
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
