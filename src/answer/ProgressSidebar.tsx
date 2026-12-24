// ============================================================
// answer/ProgressSidebar.tsx : 回答画面の右側サイドバー
// 企業別の合計点リスト・注意書き・「入力内容を確認する」ボタンを縦に並べる。
// ============================================================

import { Button, LinearProgress, Stack } from "@mui/material"
import { useNavigate } from "react-router"
import { Body, H4 } from "@/types/font.ts"
import { useCategories, useCompanyScores, useDepartmentId } from "@/types/hook.ts"
import Block from "@/components/Block.tsx"

// 企業別の合計点リスト（このファイルの中だけで使う部品なので export していない）
// 点数は入力した回答から計算している（useCompanyScores）
const CompanyProgressList = () => {
    const scores = useCompanyScores()
    const fullScore = useCategories().reduce((sum, c) => sum + c.配点, 0)
    return (
        <Stack
            sx={{ gap: 2 }}
        >
            <H4>企業別の合計（{fullScore}点満点）</H4>
            {scores.map(s => (
                <Stack
                    key={s.企業コード}
                    sx={{ gap: 0.5 }}
                >
                    {/* 会社名（左）と点数（右） */}
                    <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between" }}
                    >
                        <Body>{s.会社名}</Body>
                        <H4>{s.合計}</H4>
                    </Stack>
                    {/* LinearProgress: MUI の横棒グラフ。
                        variant="determinate" で value（0〜100）の割合だけ棒を伸ばす */}
                    <LinearProgress
                        variant="determinate"
                        value={fullScore === 0 ? 0 : s.合計 / fullScore * 100}
                        sx={{
                            height: 4,
                            borderRadius: 999,
                            backgroundColor: theme => theme.palette.grey[200], // 棒の背景
                        }}
                    />
                </Stack>
            ))}
        </Stack>
    )
}

// 回答画面（設問ごとモード）の右側サイドバー
export default function ProgressSidebar() {
    // useNavigate: ボタンなどから別の URL へ移動するための関数を返すフック
    const navigate = useNavigate()
    const departmentId = useDepartmentId()
    return (
        <Stack
            sx={{
                width: 320,
                gap: 1.5,
            }}
        >
            {/* 合計点リストのカード */}
            <Block
                sx={{
                    borderRadius: 2,
                }}
            >
                <CompanyProgressList />
            </Block>
            {/* 注意書きのカード */}
            <Block
                sx={{
                    borderRadius: 2,
                }}
            >
                <Body>
                    入力内容は自動で下書き保存されます。回答期限までは、提出後も修正して再提出できます。
                </Body>
            </Block>
            {/* fullWidth で横幅いっぱいのボタン。押すと確認画面（/answer/:departmentId/confirm）へ移動する */}
            <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={() => navigate(`/answer/${departmentId}/confirm`)}
            >
                入力内容を確認する
            </Button>
        </Stack>
    )
}
