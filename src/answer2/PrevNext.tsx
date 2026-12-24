// ============================================================
// answer2/PrevNext.tsx : URL を使って前後の設問へ移動するボタン（試作）
// ※ Answer2 からのみ使われていて、現在の画面では使われていない。
//   "/answer/:category/:question" のようなルートがある前提のコード。
//   今使われている answer/QuestionPrevNext.tsx は、URL ではなく atom の状態で移動する。
// ============================================================

// Link: ページを再読み込みせずに URL を切り替えるリンク部品
// useParams: URL の中の可変部分（:category など）を取り出すフック
import { Link, useParams } from "react-router"
import { Button, Stack } from "@mui/material"
import { useAtomValue } from "jotai"
import { questionOrderAtom } from "@/types/atoms.ts"
import { useDepartmentId } from "@/types/hook.ts"


const PrevNext = () => {
    // 例: URL が /answer/B1/Q2 なら category = "B1", question = "Q2"
    const { category, question } = useParams()
    // 全設問の並び ["B1/Q1", "B1/Q2", "B2/Q3", ...]
    const order = useAtomValue(questionOrderAtom(useDepartmentId()))
    // 両方そろっていれば "B1/Q2" のような文字列、なければ空文字
    const currentQuestion = category && question ? `${category}/${question}` : ""
    // 並びの中で今が何番目か（見つからなければ -1）
    const currentIndex = order.indexOf(currentQuestion)
    // 前後の設問。範囲外なら undefined になる
    const previousQuestion = order[currentIndex - 1]
    const nextQuestion = order[currentIndex + 1]
    const currentPath = `/answer/${currentQuestion}`
    const toPath = (question: string) => `/answer/${question}`
    // 前/次がなければ今のページのパスを入れておく（ボタンは下で disabled になる）
    const previousPath = previousQuestion
        ? toPath(previousQuestion)
        : currentPath
    const nextPath = nextQuestion
        ? toPath(nextQuestion)
        : currentPath

    return (
        <Stack
            direction="row"
            sx={{ columnGap: 1 }}
        >
            {/* component={Link} で、MUI の Button の見た目のまま react-router の Link として動かす */}
            <Button
                variant="outlined"
                disabled={currentIndex <= 0} // 最初の設問（または見つからない）なら押せない
                component={Link}
                to={previousPath}
                sx={{
                    width: 90,
                    height: 36,
                }}
            >
                前の設問
            </Button>
            <Button
                variant="outlined"
                disabled={currentIndex < 0 || currentIndex >= order.length - 1} // 見つからない or 最後の設問なら押せない
                component={Link}
                to={nextPath}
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

export default PrevNext
