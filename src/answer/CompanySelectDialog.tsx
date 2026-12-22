// ============================================================
// answer/CompanySelectDialog.tsx : 「評価する企業を選ぶ」ダイアログ
// 企業をチェックボックスで選び、「この内容で決定する」で companySelectionAtom に保存する。
// 「キャンセル」や枠の外のクリックで閉じたときは、チェックの変更を保存しない。
// ============================================================

import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack } from "@mui/material"
import { useState } from "react"
import { useSetAtom } from "jotai"
import { companySelectionAtom } from "@/types/atoms.ts"
import { Body, H4 } from "@/types/font.ts"
import type { Company } from "@/types/index.ts"

type Props = {
    open: boolean          // ダイアログを開いているかどうか
    companies: Company[]   // 全企業（今の選択状態付き）
    onClose: () => void    // 閉じるときに呼ぶ関数（親の open を false にする）
}

export default function CompanySelectDialog({ open, companies, onClose }: Props) {
    return (
        // Dialog: MUI のモーダル。open が true の間だけ表示され、後ろの画面は暗くなる。
        // 閉じると中身（CompanySelectForm）は消えるので、開くたびにチェックが今の選択状態から始まる
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            aria-labelledby="company-select-dialog-title"
        >
            <CompanySelectForm
                companies={companies}
                onClose={onClose}
            />
        </Dialog>
    )
}

// ダイアログの中身（このファイルの中だけで使う部品なので export していない）
const CompanySelectForm = ({ companies, onClose }: Omit<Props, "open">) => {
    const setSelection = useSetAtom(companySelectionAtom)
    // 決定するまでの「下書き」のチェック状態。選択中の企業コードを Set（重複しない集合）で持つ。
    // useState(() => ...) と関数で渡すと、最初の1回だけ計算される
    const [checked, setChecked] = useState(
        () => new Set(companies.filter(c => c.選択).map(c => c.企業コード)),
    )

    // 1社分のチェックを切り替える。Set は直接書き換えず、コピーを作ってから変更する（React のルール）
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

    // 「この内容で決定する」: 全企業分の { 企業コード: true/false } を作って保存し、閉じる
    const handleSubmit = () => {
        setSelection(Object.fromEntries(
            companies.map(c => [c.企業コード, checked.has(c.企業コード)]),
        ))
        onClose()
    }

    return (
        <>
            <DialogTitle
                id="company-select-dialog-title"
                sx={{
                    px: 4,
                    pt: 4,
                    pb: 1,
                    fontSize: 22,
                    fontWeight: 700,
                }}
            >
                評価する企業を選ぶ
            </DialogTitle>
            <DialogContent
                sx={{
                    px: 4,
                }}
            >
                {/* 説明文と、その下の選択エリアの間隔は gap で取る（margin は使わない） */}
                <Stack
                    sx={{
                        gap: 3,
                    }}
                >
                    <Body
                        sx={{
                            color: "text.secondary",
                            lineHeight: 1.8,
                        }}
                    >
                        記入資格のある企業にチェックを付けてください。チェックを外した企業は入力欄に表示されません。あとから何度でも変更できます。
                    </Body>
                    {/* 選択数・ボタンの行と、チェックボックス一覧の間隔 */}
                    <Stack
                        sx={{
                            gap: 1.5,
                        }}
                    >
                        {/* 選択数（左）と、すべて選択 / すべて解除（右） */}
                        <Stack
                            direction="row"
                            sx={{
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <H4
                                sx={{
                                    fontSize: 14,
                                }}
                            >
                                {companies.length}社中 {checked.size}社を選択中
                            </H4>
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
                        {/* 企業のチェックボックス一覧。2列のグリッドで、多ければこの枠の中だけスクロールする */}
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
                            }}
                        >
                            {companies.map(c => (
                                // FormControlLabel: チェックボックスと文字をセットにする。文字をクリックしてもチェックが切り替わる
                                <FormControlLabel
                                    key={c.企業コード}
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
                                        columnGap: 1.5, // チェックボックスと会社名の間隔
                                        alignItems: "flex-start", // 会社名が2行になってもチェックボックスは上に揃える
                                        borderBottom: "1px solid",
                                        borderColor: "divider",
                                        "& .MuiCheckbox-root": {
                                            p: 0,
                                        },
                                        "& .MuiFormControlLabel-label": {
                                            fontSize: 14,
                                        },
                                    }}
                                />
                            ))}
                        </Box>
                    </Stack>
                </Stack>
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
                    size="large"
                    onClick={onClose}
                >
                    キャンセル
                </Button>
                <Button
                    variant="contained"
                    size="large"
                    disableElevation
                    onClick={handleSubmit}
                >
                    この内容で決定する
                </Button>
            </DialogActions>
        </>
    )
}
