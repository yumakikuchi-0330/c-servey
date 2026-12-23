// ============================================================
// answer/CompanySelectDialog.tsx : 「評価する企業を選ぶ」ダイアログ
// 企業をチェックボックスで選び、「この内容で決定する」で companySelectionAtom に保存する。
// 保存すると companiesAtom（atoms.ts）が計算し直され、選択した企業だけが入力欄・一覧・確認画面に表示される。
// ============================================================

import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Stack } from "@mui/material"
import { useState } from "react"
import { useSetAtom } from "jotai"
import { companySelectionAtom } from "@/types/atoms.ts"
import type { Company } from "@/types/index.ts"
import { Body } from "@/types/font.ts"

type Props = {
    open: boolean          // ダイアログを開いているかどうか
    companies: Company[]   // 全企業（今の選択状態付き）
    onClose: () => void    // 閉じるときに呼ぶ関数（親の open を false にする）
}

// ダイアログの外枠

export default function CompanySelectDialog({ open, companies, onClose }: Props) {
    return (
        // Dialog: MUI のモーダル。open が true の間だけ表示され、後ろの画面は暗くなる。
        // 閉じると中身（CompanySelectForm）は消えるので、開くたびにチェックが今の選択状態から始まる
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

// ダイアログの中身（このファイルの中だけで使う部品なので export していない）
// Omit<Props, "open">: Props から open だけを除いた型
const CompanySelectForm = ({ companies, onClose }: Omit<Props, "open">) => {
    // useSetAtom: atom の「更新関数だけ」を受け取る（値は読まない）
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
    // [この内容で決定する]：全企業分の { 企業コード: true/false } を作って companySelectionAtom に保存し、閉じる。
    // キャンセルや枠の外のクリックで閉じたときはここを通らないので、チェックの変更は捨てられる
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
                {/* 説明文 */}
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
                    {/* 下書きのチェックだけを全部付ける / 全部外す（決定するまで保存はされない） */}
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
                {/* 企業のチェックボックス一覧。2列のグリッドで、多ければこの枠の中だけスクロールする。
                    最後の行の区切り線は消す（:last-child = 最後の1社、
                    :nth-last-child(2):nth-child(odd) = 最後の行が2社並ぶときの左側） */}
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
                        // 1社分: チェックボックス＋会社名と、その下の区切り線
                        <Stack
                            key={c.企業コード}
                        >
                            {/* FormControlLabel: チェックボックスと文字をセットにする。文字をクリックしてもチェックが切り替わる */}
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
                                    alignItems: "flex-start", // 会社名が2行になってもチェックボックスは上に揃える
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
            {/* フッター: キャンセル（変更を捨てて閉じる）と 決定（保存して閉じる） */}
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
