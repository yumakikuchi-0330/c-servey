// ============================================================
// answer/ProgressSidebar.tsx : 回答画面の右側サイドバー
// 企業別の合計点リスト・注意書き・「入力内容を確認する」ボタンを縦に並べる。
// ============================================================

import { Button, LinearProgress, Stack } from "@mui/material"
import { useAtomValue } from "jotai"
import { useNavigate } from "react-router"
import { Body, H4 } from "@/types/font.ts"
import { companyProgressAtom } from "@/types/atoms.ts"
import Block from "@/components/Block.tsx"

// 企業別の合計点リスト（このファイルの中だけで使う部品なので export していない）
// ※ 点数は stub の仮データ（companyScores）で、実際の回答内容とはまだ連動していない
const CompanyProgressList = () => {
    // 非同期 atom。読み込み中は外側の Block の Suspense がくるくるを表示する
    const companies = useAtomValue(companyProgressAtom)
    return (
        <Stack
            sx={{ gap: 2 }}
        >
            <H4>企業別の合計（100点満点）</H4>
            {companies.map(c => (
                <Stack
                    key={c.企業コード}
                    sx={{ gap: 0.5 }}
                >
                    {/* 会社名（左）と点数（右） */}
                    <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between" }}
                    >
                        <Body>{c.会社名}</Body>
                        <H4>{c.点数}</H4>
                    </Stack>
                    {/* LinearProgress: MUI の横棒グラフ。
                        variant="determinate" で value（0〜100）の割合だけ棒を伸ばす。
                        100点満点なので点数をそのまま value に渡せる */}
                    <LinearProgress
                        variant="determinate"
                        value={c.点数}
                        sx={{
                            height: 4,
                            borderRadius: 999,
                            backgroundColor: theme => theme.palette.grey[200], // 棒の背景
                            // 伸びる部分（内側の要素）の色を指定
                            "& .MuiLinearProgress-bar": {
                                backgroundColor: theme => theme.palette.primary.main,
                            },
                        }}
                    />
                </Stack>
            ))}
        </Stack>
    )
}

export default function ProgressSidebar() {
    const navigate = useNavigate()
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
                    width: "100%",
                    minHeight: 400,
                    borderRadius: 2,
                }}
                contentSx={{
                    p: 2,
                }}
            >
                <CompanyProgressList />
            </Block>
            {/* 注意書きのカード */}
            <Block
                sx={{
                    width: "100%",
                    borderRadius: 2,
                }}
                contentSx={{
                    p: 2,
                }}
            >
                <Body
                    sx={{
                        color: "text.primary",
                    }}
                >
                    入力内容は自動で下書き保存されます。回答期限までは、提出後も修正して再提出できます。
                </Body>
            </Block>
            {/* fullWidth で横幅いっぱいのボタン。押すと確認画面へ移動する */}
            <Button
                fullWidth
                variant="contained"
                onClick={() => navigate("/answer/confirm")}
                sx={{
                    py: 1.25,
                    fontWeight: 700,
                }}
            >
                入力内容を確認する
            </Button>
        </Stack>
    )
}
