// ============================================================
// Block.tsx : 白いカード（Card）の共通部品
// 画面では MUI の Card / CardContent を直接使わず、この Block を使う。
// 中身がデータ待ちの間は、カードの中だけにくるくる（Progress）を表示する。
// ============================================================

import { Suspense, type ReactNode } from "react"
import { Card, CardContent, type SxProps, type Theme } from "@mui/material"
import Progress from "@/components/Progress.tsx"


// このコンポーネントが受け取る props の型
type Props = {
    children: ReactNode  // <Block>ここに書いた中身</Block>。ReactNode は「表示できるもの全般」の型
    sx?: SxProps<Theme>  // Card 本体に追加するスタイル（大きさ・枠線など。任意）
}

// 引数の { children, sx } は props の分割代入
export default function Block({ children, sx }: Props) {

    return (
        <Card
            sx={{ ...sx }}
        >
            {/* ここに Suspense があるので、データ待ちでもページ全体ではなくこのカードだけがローディングになる。
                （PageBase の Suspense より内側にあるので、こちらが優先される）
                ※ データを読む（useAtomValue など）のは children 側のコンポーネントである必要がある */}
            <Suspense
                fallback={<Progress />}
            >
                {/* カードの内側の余白は全カード共通（左右 24px）。height: "100%" で中身をカードの高さいっぱいに広げる */}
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
