import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Stack } from "@mui/material"
import { useState } from "react"
import { useSetAtom } from "jotai"
import { companySelectionAtom } from "@/types/atoms.ts"
import type { Company } from "@/types/index.ts"
import { Body } from "@/types/font.ts"

type Props = {
    open: boolean
    companies: Company[]
    onClose: () => void
}

export default function CompanySelectDialog({ open, companies, onClose }: Props) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <CompanySelectForm
                companies={companies}
                onClose={onClose}
            />
        </Dialog>
    )
}

const CompanySelectForm = ({ companies, onClose }: Omit<Props, "open">) => {
    const setSelection = useSetAtom(companySelectionAtom)
    const [checked, setChecked] = useState(
        () => new Set(companies.filter(c => c.選択).map(c => c.企業コード)),
    )
    const toggle = (companyCode: string) => {
        setChecked(current => {
            const next = new Set(current)
            if (next.has(companyCode)) {
                next.delete(companyCode)
            } else {
                next.add(companyCode)
            }
            return next
        })
    }
    // [この内容で決定する]：全企業分の企業コードを作って保存し、閉じる
    const handleSubmit = () => {
        setSelection(Object.fromEntries(
            companies.map(c => [c.企業コード, checked.has(c.企業コード)]),
        ))
        onClose()
    }
    return (
        <Stack
            sx={{
                padding: 1,
            }}
        >
            <DialogTitle
                sx={{
                    fontWeight: 700,
                }}
            >
                評価する企業を選ぶ
            </DialogTitle>
            <DialogContent>
                <Body
                    sx={{
                        color: "text.secondary",
                    }}
                >
                    記入資格のある企業にチェックを付けてください。チェックを外した企業は入力欄に表示されません。あとから何度でも変更できます。
                </Body>
                {/* 選択数（左）と、すべて選択 / すべて解除（右） */}
                <Stack
                    direction="row"
                    sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        py: 2,
                    }}
                >
                    <Body
                        sx={{
                            fontWeight: 700,
                        }}
                    >
                        {companies.length}社中 {checked.size}社を選択中
                    </Body>
                    <Stack
                        direction="row"
                        sx={{
                            gap: 1,
                        }}
                    >
                        <Button
                            variant="outlined"
                            onClick={() => setChecked(new Set(companies.map(c => c.企業コード)))}
                        >
                            すべて選択
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => setChecked(new Set())}
                        >
                            すべて解除
                        </Button>
                    </Stack>
                </Stack>
                {/* 企業のチェックボックス一覧 */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        columnGap: 3,
                        maxHeight: 360,
                        overflowY: "auto",
                        px: 2,
                        py: 1,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        "& > :last-child > .MuiDivider-root, & > :nth-last-child(2):nth-child(odd) > .MuiDivider-root": {
                            display: "none",
                        },
                    }}
                >
                    {companies.map(c => (
                        <Stack
                            key={c.企業コード}
                        >
                            <FormControlLabel
                                label={c.会社名}
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={checked.has(c.企業コード)}
                                        onChange={() => toggle(c.企業コード)}
                                    />
                                }
                                sx={{
                                    m: 0,
                                    py: 1,
                                    columnGap: 1.5,
                                    alignItems: "flex-start",
                                    "& .MuiCheckbox-root": {
                                        p: 0,
                                    },
                                    "& .MuiFormControlLabel-label": {
                                        fontSize: 14,
                                    },
                                }}
                            />
                            <Divider />
                        </Stack>
                    ))}
                </Box>
            </DialogContent>
            <DialogActions
                sx={{
                    px: 4,
                    pb: 4,
                    gap: 1,
                }}
            >
                <Button
                    variant="outlined"
                    size="medium"
                    onClick={onClose}
                >
                    キャンセル
                </Button>
                <Button
                    variant="contained"
                    size="medium"
                    disableElevation
                    onClick={handleSubmit}
                >
                    この内容で決定する
                </Button>
            </DialogActions>
        </Stack>
    )
}
