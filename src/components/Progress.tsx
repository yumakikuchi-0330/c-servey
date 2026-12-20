// ============================================================
// Progress.tsx : カードの中央にくるくるを出すローディング表示
// Block.tsx の Suspense の fallback として使われる（カード単位の読み込み中）。
// ============================================================

import { CircularProgress, Stack } from "@mui/material"


export default function Progress() {
    return (
        <Stack
            sx={{
                width: "100%",
                height: "100%",
                color: 'grey.400', // テーマのグレーを文字列で指定する書き方
                alignItems: "center",     // 横方向の中央
                justifyContent: "center", // 縦方向の中央（Stack は縦並びなので）
            }}
        >
            <CircularProgress
                color="inherit"
            />
        </Stack>
    )
}
