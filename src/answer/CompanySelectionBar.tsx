import { Button, Stack } from "@mui/material"
import { useState } from "react"
import Block from "@/components/Block.tsx"
import CompanySelectDialog from "@/answer/CompanySelectDialog.tsx"
import { Body } from "@/types/font.ts"
import type { Company } from "@/types/index.ts"
type Props = {
    companies: Company[]
}
export default function CompanySelectionBar({ companies }: Props) {
    const [open, setOpen] = useState(false)
    return (
        <Stack
            sx={{
                height: 50,
            }}
        >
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
                    <Stack
                        direction="row"
                        sx={{
                            gap: 1.5,
                            alignItems: "center",
                        }}
                    >
                        <Body>評価する企業</Body>
                        <Body>
                            {companies.filter(c => c.選択).length}社を選択中（全{companies.length}社）
                        </Body>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => setOpen(true)}
                        >
                            評価する企業を選ぶ
                        </Button>
                    </Stack>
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
        </Stack>
    )
}
