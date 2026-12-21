// ============================================================
// answer/CompanySelectionBar.tsx : 回答画面上部の「評価する企業」バー
// 選択中の企業数と、企業を選ぶボタンを表示する。ボタンを押すと CompanySelectDialog が開く。
// ============================================================

import { Button, Stack } from "@mui/material"
import { useState } from "react"
import Block from "@/components/Block.tsx"
import CompanySelectDialog from "@/answer/CompanySelectDialog.tsx"
import { Body } from "@/types/font.ts"
import type { Company } from "@/types/index.ts"

type Props = {
    companies: Company[] // 全企業（親の Answer.tsx から受け取る）
}

export default function CompanySelectionBar({ companies }: Props) {
    // ダイアログを開いているかどうか
    const [open, setOpen] = useState(false)

    return (
        <>
            {/* 影をなくして枠線だけにした、細長いカード */}
            <Block
                sx={{
                    border: "1px solid",
                    borderColor: theme => theme.palette.divider,
                    boxShadow: "none",
                }}
                contentSx={{
                    py: 1,
                    // CardContent は最後の要素のとき下の余白が大きくなる MUI の仕様があるので、上下を揃えるために上書き
                    "&:last-child": {
                        pb: 1,
                    },
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                    }}
                >
                    {/* 左側: ラベル・選択数・ボタン */}
                    <Stack
                        direction="row"
                        sx={{
                            alignItems: "center",
                            gap: 1.5,
                        }}
                    >
                        <Body>評価する企業</Body>
                        {/* 選択: true の企業数 と 全企業数 を表示（例: 13社を選択中（全14社）） */}
                        <Body>
                            {companies.filter(c => c.選択).length}社を選択中（全{companies.length}社）
                        </Body>
                        {/* 押すと「評価する企業を選ぶ」ダイアログを開く */}
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => setOpen(true)}
                        >
                            評価する企業を選ぶ
                        </Button>
                    </Stack>
                    {/* 右側: 注意書き */}
                    <Body
                        sx={{
                            color: "text.primary",
                        }}
                    >
                        記入資格のある企業のみ選択してください
                    </Body>
                </Stack>
            </Block>
            <CompanySelectDialog
                open={open}
                companies={companies}
                onClose={() => setOpen(false)}
            />
        </>
    )
}
