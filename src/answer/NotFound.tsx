// ============================================================
// answer/NotFound.tsx : 404（ページが見つからない）表示
// router.ts の "*"（どの URL にも当てはまらないとき）と、
// 回答画面で設問データが見つからないときに使われる。
// ============================================================

import { Stack } from "@mui/material"
import { H2 } from "@/types/font.ts"

export default function NotFound() {
    return (
        <Stack
            sx={{
                width: "100%",
                alignItems: "center", // 文字を中央に寄せる
                py: 4,                // 上下に 32px の余白
            }}
        >
            <H2>404 - ページが見つかりません</H2>
        </Stack>
    )
}
