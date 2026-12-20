// ============================================================
// PageBase.tsx : 全ページ共通のレイアウト（ヘッダー＋グレーの背景）
// router.ts で "/" の Component に指定されていて、子ルートの画面は <Outlet /> に入る。
// ============================================================

import { Suspense } from "react"
// Outlet: 子ルート（Home や Answer）を表示する「差し込み口」
import { Outlet } from "react-router"
// Stack: 子要素を縦（または横）に並べる MUI のレイアウト部品（中身は display: flex）
import { Stack } from "@mui/material"
import { grey } from "@mui/material/colors"
import Header from "@/common/Header.tsx"
import Loading from "@/components/Loading.tsx"


export default function PageBase() {
    return (
        <Stack>
            <Header />
            {/* sx は MUI のスタイル指定。p: 2 の数字は 8px 単位（2 → 16px）。pb は padding-bottom */}
            <Stack
                sx={{
                    p: 2,
                    pb: 6,
                    bgcolor: grey[100],
                    alignItems: "center", // 子要素を横方向の中央に寄せる
                    // 画面の高さ(100dvh) からヘッダーの高さ(64px) を引いた分を最低限の高さにする
                    minHeight: "calc(100dvh - 64px)",
                }}
            >
                {/* Suspense: 中のコンポーネントが非同期 atom のデータ待ちの間、fallback を表示する。
                    ここでは画面全体を覆うローディング（Loading）を出す */}
                <Suspense
                    fallback={<Loading />}
                >
                    <Outlet />
                </Suspense>
            </Stack>
        </Stack>
    )
}
