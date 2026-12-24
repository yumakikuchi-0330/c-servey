// ============================================================
// answer/CompanySelectionBar.tsx : 回答画面上部の「評価する企業」バー
// 選択中の企業数と「評価する企業を選ぶ」ボタンを表示する。
// ボタンを押すとダイアログが開き、そこで評価対象の企業を選び直せる。
// ダイアログの開閉は companySelectDialogOpenAtom で管理している。
// ============================================================

import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Stack } from "@mui/material"
import { useState, type ChangeEvent } from "react"
import { useAtom, useSetAtom } from "jotai"
import Block from "@/components/Block.tsx"
import { companySelectDialogOpenAtom, companySelectionAtom } from "@/types/atoms.ts"
import { Body, H4, Caption, CaptionTitle } from "@/types/font.ts"
import { useCompanies } from "@/types/hook.ts"

export default function CompanySelectionBar() {
    const companies = useCompanies()
    const [open, setOpen] = useAtom(companySelectDialogOpenAtom)

    return (
        <Block>
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        alignItems: "center",
                        gap: 1.5,
                    }}
                >
                    <CaptionTitle>評価する企業</CaptionTitle>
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
                <Caption>記入資格のある企業のみ選択してください</Caption>
            </Stack>
            <Dialog
                open={open}
                onClose={() => setOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <CompanySelectForm />
            </Dialog>
        </Block>
    )
}

// ダイアログの中身。ダイアログを開くたびに作り直されるので、チェック状態は毎回今の選択から始まる
const CompanySelectForm = () => {
    const companies = useCompanies()
    const setOpen = useSetAtom(companySelectDialogOpenAtom)
    const setSelection = useSetAtom(companySelectionAtom)
    // 決定するまでの下書き。チェックしている企業コードの配列
    const [checked, setChecked] = useState(
        () => companies.filter(c => c.選択).map(c => c.企業コード),
    )
    // 20社以下は2列、21社以上は3列に並べる
    const columns = companies.length > 20 ? 3 : 2
    // チェックボックスの value（企業コード）を、チェックなら追加、外したら取り除く
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { value, checked: isChecked } = e.target
        setChecked(current => isChecked ? [...current, value] : current.filter(code => code !== value))
    }
    // この内容で決定する：全企業分の選択状態を保存して閉じる
    const handleSubmit = () => {
        setSelection(Object.fromEntries(
            companies.map(c => [c.企業コード, checked.includes(c.企業コード)]),
        ))
        setOpen(false)
    }

    return (
        <Block>
            <DialogTitle>
                評価する企業を選ぶ
            </DialogTitle>
            <DialogContent>
                <Stack
                    sx={{
                        gap: 2,
                    }}
                >
                    <Body>
                        記入資格のある企業にチェックを付けてください。チェックを外した企業は入力欄に表示されません。あとから何度でも変更できます。
                    </Body>
                    <Stack
                        direction="row"
                        sx={{
                            justifyContent: "space-between",
                            gap: 1,
                        }}
                    >
                        <H4>{companies.length}社中 {checked.length}社を選択中</H4>
                        <Stack
                            direction="row"
                            sx={{
                                gap: 1,
                            }}
                        >
                            <Button
                                variant="outlined"
                                onClick={() => setChecked(companies.map(c => c.企業コード))}
                            >
                                すべて選択
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={() => setChecked([])}
                            >
                                すべて解除
                            </Button>
                        </Stack>
                    </Stack>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: `repeat(${columns}, 1fr )`,
                            columnGap: 3,
                            "& > :nth-child(3n+1):nth-last-child(-n+3) > .MuiDivider-root, & > :nth-child(3n+1):nth-last-child(-n+3) ~ * > .MuiDivider-root": {
                                display: "none",
                            },
                        }}
                    >
                        {companies.map(c => (
                            <Stack
                                key={c.企業コード}
                            >
                                <FormControlLabel
                                    label={<Body>{c.会社名}</Body>}
                                    control={
                                        <Checkbox
                                            size="small"
                                            value={c.企業コード}
                                            checked={checked.includes(c.企業コード)}
                                            onChange={handleChange}
                                        />
                                    }
                                    sx={{
                                        py: 1,
                                    }}
                                />
                                <Divider />
                            </Stack>
                        ))}
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="outlined"
                    onClick={() => setOpen(false)}
                >
                    キャンセル
                </Button>
                <Button
                    variant="contained"
                    disableElevation
                    onClick={handleSubmit}
                >
                    この内容で決定する
                </Button>
            </DialogActions>
        </Block>
    )
}
