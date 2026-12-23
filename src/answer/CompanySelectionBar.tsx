// ============================================================
// answer/CompanySelectionBar.tsx : 回答画面上部の「評価する企業」バー
// 選択中の企業数と「評価する企業を選ぶ」ボタンを表示する。
// ボタンを押すと CompanySelectDialog が開き、そこで評価対象の企業を選び直せる。
// ============================================================

import { Button, Stack } from "@mui/material"
import { useState } from "react"
import Block from "@/components/Block.tsx"
import CompanySelectDialog from "@/answer/CompanySelectDialog.tsx"
import { Body } from "@/types/font.ts"
import type { Company } from "@/types/index.ts"

type Props = {
    companies: Company[] // 全企業（親の Answer.tsx から受け取る。選択状態付き）
}

export default function CompanySelectionBar({ companies }: Props) {
    // ダイアログを開いているかどうか（この部品の中だけで使う状態なので useState）
    const [open, setOpen] = useState(false)
    return (
        <Stack
            sx={{
                height: 50,
            }}
        >
            {/* 影をなくして枠線だけにした、細長いカード */}
            <Block
                sx={{
                    height: "100%",
                    py: 1,
                    border: "1px solid",
                    borderColor: theme => theme.palette.divider,
                    boxShadow: "none",
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        height: "100%",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    {/* 左側: ラベル・選択数・ボタン */}
                    <Stack
                        direction="row"
                        sx={{
                            gap: 1.5,
                            alignItems: "center",
                        }}
                    >
                        <Body>評価する企業</Body>
                        {/* 選択: true の企業数 と 全企業数（例: 13社を選択中（全14社）） */}
                        <Body>
                            {companies.filter(c => c.選択).length}社を選択中（全{companies.length}社）
                        </Body>
                        {/* 押すとダイアログを開く */}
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
            {/* 「評価する企業を選ぶ」ダイアログ。open が true の間だけ表示される。
                決定すると companySelectionAtom が変わり、companies（選択状態）が全画面で更新される */}
            <CompanySelectDialog
                open={open}
                companies={companies}
                onClose={() => setOpen(false)}
            />
        </Stack>
    )
}
