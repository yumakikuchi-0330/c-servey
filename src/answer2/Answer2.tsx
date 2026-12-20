// ============================================================
// answer2/Answer2.tsx : 回答画面の別案（試作）
// ※ 現在 router.ts には登録されておらず、どこからも使われていない。
//   PrevNext.tsx と組み合わせて、URL（/answer/B1/Q1 など）で設問を切り替える方式を試したものと思われる。
// ============================================================

import { Stack } from "@mui/material"
import PrevNext from "@/answer2/PrevNext.tsx"
import { Body, H3 } from "@/types/font.ts"
import { useQuestion } from "@/types/hook.ts"
import NotFound from "@/answer/NotFound"

const Answer2 = () => {
    // 表示する1問（分野情報付き）。見つからなければ undefined
    const data = useQuestion()

    // 早期 return: データがなければ 404 を表示してここで終わる
    if (!data) {
        return <NotFound />
    }

    return (
        // 左に設問文、右に前へ/次へボタン
        <Stack
            direction="row"
            sx={{
                justifyContent: "space-between",
                alignItems: "flex-start",
            }}
        >
            <Stack
                sx={{
                    rowGap: 1,
                }}
            >
                <Body>{data.分野名}（{data.配点}点）</Body>
                {/* 設問見出はオプショナルなので、あるときだけ表示 */}
                {data.設問.設問見出 && <H3>{data.設問.設問見出}</H3>}
                <Body>{data.設問.設問内容}</Body>
            </Stack>
            <PrevNext />
        </Stack>
    )
}

export default Answer2
