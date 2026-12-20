// ============================================================
// answer/QuestionPrevNext.tsx : 「前の設問」「次の設問」ボタン
// URL は変えずに、answerNavigationAtom（表示中の分野・設問）を書き換えて設問を切り替える。
// atom が変わると、それを読んでいる useQuestion → Answer.tsx が自動で再描画される。
// ============================================================

import { Button, Stack } from "@mui/material"
import { useAtom, useAtomValue } from "jotai"
import { answerNavigationAtom, questionOrderAtom } from "@/types/atoms.ts"

type Props = {
    questionId: string // 今の設問 ID（例: "B1/Q2"）
}

export default function QuestionPrevNext({ questionId }: Props) {
    // 全設問の並び ["B1/Q1", "B1/Q2", "B2/Q3", ...]
    const order = useAtomValue(questionOrderAtom)
    // [値, 更新関数] のうち更新関数だけ使うので、1つ目を空にしている
    //（書き込みだけなら useSetAtom(answerNavigationAtom) という書き方もある）
    const [, setNavigation] = useAtom(answerNavigationAtom)
    // 今の設問が並びの何番目か（見つからなければ -1）
    const currentIndex = order.indexOf(questionId)

    // offset = -1 なら前、+1 なら次へ移動する
    const move = (offset: number) => {
        const target = order[currentIndex + offset] // 移動先（例: "B2/Q3"）
        if (!target) {
            return // 範囲外なら何もしない
        }

        // "B2/Q3" を "/" の位置で分割して、分野コードと設問コードに分ける
        const separatorIndex = target.indexOf("/")
        if (separatorIndex < 1) {
            return // "/" がない、または先頭にある（不正な形）なら何もしない
        }

        const categoryCode = target.slice(0, separatorIndex)  // "B2"
        const questionCode = target.slice(separatorIndex + 1) // "Q3"

        // 表示中の分野を切り替え、その分野で表示する設問も記録する。
        // オブジェクトの入れ子も、それぞれ ...（スプレッド）でコピーしてから書き換えている
        setNavigation(current => ({
            ...current,
            activeCategory: categoryCode,
            currentQuestionByCategory: {
                ...current.currentQuestionByCategory,
                [categoryCode]: questionCode,
            },
        }))
    }

    return (
        <Stack
            direction="row"
            sx={{ columnGap: 1 }}
        >
            <Button
                variant="outlined"
                disabled={currentIndex <= 0} // 最初の設問なら押せない
                onClick={() => move(-1)}
                sx={{
                    width: 90,
                    height: 36,
                }}
            >
                前の設問
            </Button>
            <Button
                variant="outlined"
                disabled={currentIndex < 0 || currentIndex >= order.length - 1} // 最後の設問なら押せない
                onClick={() => move(1)}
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
