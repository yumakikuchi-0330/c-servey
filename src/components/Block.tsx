// ============================================================
// Block.tsx : 白いカード（Card）の共通部品
// 中身がデータ待ちの間は、カードの中だけにくるくる（Progress）を表示する。
// ============================================================

import { Suspense, type ReactNode } from "react"
import { Card, CardContent, type SxProps, type Theme } from "@mui/material"
import Progress from "@/components/Progress.tsx"


// このコンポーネントが受け取る props の型
type Props = {
    children: ReactNode     // <Block>ここに書いた中身</Block>。ReactNode は「表示できるもの全般」の型
    sx?: SxProps<Theme>     // Card 本体に追加するスタイル（任意）
    contentSx?: SxProps<Theme> // 内側の CardContent のスタイル（任意。指定すると下のデフォルトを置き換える）
}

// 引数の { children, sx, contentSx } は props の分割代入
export default function Block({ children, sx, contentSx }: Props) {

    return (
        <Card
            sx={{ ...sx }}
        >
            {/* ここに Suspense があるので、データ待ちでもページ全体ではなくこのカードだけがローディングになる。
                （PageBase の Suspense より内側にあるので、こちらが優先される） */}
            <Suspense
                fallback={<Progress />}
            >
                {/* contentSx が渡されていなければ（undefined なら）?? の右のデフォルト値を使う */}
                <CardContent
                    sx={contentSx ?? {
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
