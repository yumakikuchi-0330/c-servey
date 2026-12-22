// ============================================================
// Header.tsx : 画面上部に固定表示されるヘッダー
// ============================================================

import { AppBar, Box, Button, Stack, Toolbar } from "@mui/material"
import { useLocation } from "react-router"
import { Body, Title } from "@/types/font.ts"
import { useTitle } from "@/types/hook.ts"

// 担当部門（仮の固定値、後で差し替える）
const DEPARTMENT_LABEL = "担当部門：[広告・メディア・エンタテインメント]部門 (回答期限7月2日)"

export default function Header() {
    const title = useTitle() // URL に応じたタイトル（hook.ts）
    // 分割代入: useLocation() の戻り値から pathname だけ取り出す
    const { pathname } = useLocation()
    const isAnswerPage = pathname.startsWith("/answer") // 回答画面かどうか

    return (
        // <> ... </> は Fragment。余計なタグを増やさずに複数の要素をまとめて返すための書き方
        <>
            {/* AppBar: MUI のヘッダーバー。position="fixed" でスクロールしても上に固定される */}
            <AppBar
                position="fixed"
                sx={{
                    color: 'text.primary', // テーマの文字色（theme.ts の grey[700]）
                    bgcolor: "#fff",
                }}
            >
                {/* Toolbar: 中身を横並びにし、高さや左右の余白を整える */}
                <Toolbar
                    sx={{ columnGap: 1 }}
                >
                    {/* タイトルと担当部門の間隔は gap で取る（margin は使わない） */}
                    <Stack
                        direction="row"
                        sx={{
                            alignItems: "center",
                            columnGap: 3,
                        }}
                    >
                        <Title>{title}</Title>
                        {/* 回答画面のときだけ、タイトルの右に担当部門を表示する */}
                        {isAnswerPage && (
                            <Body
                                sx={{
                                    color: "text.secondary",
                                }}
                            >
                                {DEPARTMENT_LABEL}
                            </Body>
                        )}
                    </Stack>
                    {/* flexGrow: 1 で空いた幅を全部埋める「スペーサー」。これより右の要素が右端に寄る */}
                    <Box
                        sx={{ flexGrow: 1 }}
                    />
                    {/* 条件 && 要素 : 条件が true のときだけ要素を表示する（回答画面のときだけ表示） */}
                    {isAnswerPage && (
                        <Body>
                            {/* 今は固定の文字。将来は実際の保存時刻を表示する想定 */}
                            下書きを保存しました 14:32
                        </Body>
                    )}
                    <Body>
                        hogehoge@example.com
                    </Body>
                    {/* まだ onClick がないので、押しても何も起きない（見た目だけ） */}
                    <Button>ログアウト</Button>
                </Toolbar>
            </AppBar>
            {/* 中身が空の Toolbar を置いて、固定ヘッダーと同じ高さの余白を作る。
                これがないと、本文がヘッダーの裏に隠れてしまう（MUI でよく使うテクニック） */}
            <Toolbar />
        </>
    )
}
