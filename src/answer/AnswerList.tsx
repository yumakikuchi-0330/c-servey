// ============================================================
// answer/AnswerList.tsx : 「一覧で入力」モードの画面
// 行 = 企業、列 = 設問 の表にして、各マスで点数を入力する。
// 分野ごとの小計（計）と、全体の合計も表示する。
// 回答データは設問ごとの入力画面（CompanyAnswer）と同じ atom なので、どちらで入力しても共有される。
// ============================================================

import { Box, Button, InputBase, MenuItem, Paper, Popper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material"
import { Fragment, useState } from "react"
import { useAtom, useAtomValue } from "jotai"
import Block from "@/components/Block.tsx"
import { companyAnswersAtom, questionsAtom } from "@/types/atoms.ts"
import { Body } from "@/types/font.ts"
import { useCompanies } from "@/types/hook.ts"

type Answer = number | "unanswered" | null | undefined

// 表の1行目（分野の見出し）の高さ。2行目の見出しをこの分だけ下にずらして固定するために使う
const HEAD_ROW1_HEIGHT = 28

// 見出しセルの共通スタイル
const headCellSx = {
    px: 0.25,
    py: 0.5,
    fontSize: 11,
    fontWeight: 700,
    color: "text.secondary",
    bgcolor: "grey.100",
    borderBottom: "none",
    lineHeight: 1.2,
} as const

// 本文セルの共通スタイル
const bodyCellSx = {
    px: 0.25,
    py: 0.5,
    borderBottom: "1px solid",
    borderColor: "grey.100",
} as const

export default function AnswerList() {
    const companies = useCompanies().filter(c => c.選択) // 選択中の企業だけ（表の行になる）
    const categories = useAtomValue(questionsAtom)       // 分野と設問（表の列になる）
    const [answers, setAnswers] = useAtom(companyAnswersAtom)
    // 全分野の配点の合計（合計列の見出しに "/100" のように出す）
    const fullScore = categories.reduce((sum, c) => sum + c.配点, 0)

    // 設問 ID を作る: ("B1", "Q1") → "B1/Q1"
    const getQuestionId = (categoryCode: string, questionCode: string) =>
        `${categoryCode}/${questionCode}`
    // 回答のキーを作る: ("B1", "Q1", "A01") → "B1/Q1/A01"（CompanyAnswer と同じ形式）
    const getAnswerKey = (categoryCode: string, questionCode: string, companyCode: string) =>
        `${getQuestionId(categoryCode, questionCode)}/${companyCode}`
    // 合計計算用の点数。数値ならその値、"unanswered" や null（未入力）なら 0 として扱う
    const getScore = (categoryCode: string, questionCode: string, companyCode: string) => {
        const value = answers[getAnswerKey(categoryCode, questionCode, companyCode)]
        return typeof value === "number" ? value : 0
    }
    const updateAnswer = (key: string, value: number | null) => {
        setAnswers(current => ({
            ...current,
            [key]: value,
        }))
    }

    return (
        <Stack
            sx={{
                gap: 2,
            }}
        >
            <Block
                sx={{
                    height: 640,
                }}
                contentSx={{
                    p: 2,
                    height: "100%",
                    "&:last-child": {
                        pb: 2,
                    },
                }}
            >
                {/* 1段目: 説明文、2段目: 表（多ければこの中だけスクロール） */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateRows: "auto minmax(0, 1fr)",
                        rowGap: 1.5,
                        height: "100%",
                        minHeight: 0,
                    }}
                >
                    <Body
                        sx={{
                            fontSize: 12,
                            color: "text.secondary",
                        }}
                    >
                        各欄に点数を入力します。Tab キーで右の欄へ移動します。見出しの「数字」は配点です。
                    </Body>
                    <TableContainer
                        sx={{
                            minHeight: 0,
                            overflow: "auto",
                        }}
                    >
                        <Table
                            size="small"
                            stickyHeader
                            aria-label="設問一覧で入力"
                            sx={{
                                borderCollapse: "separate",
                            }}
                        >
                            <TableHead>
                                {/* 見出し1行目: 企業 / 分野ごとの見出し / 合計 */}
                                <TableRow
                                    sx={{
                                        height: HEAD_ROW1_HEIGHT,
                                    }}
                                >
                                    <TableCell
                                        rowSpan={2}
                                        sx={{
                                            ...headCellSx,
                                            minWidth: 170,
                                            pl: 1,
                                            left: 0,
                                            zIndex: 4,
                                        }}
                                    >
                                        企業
                                    </TableCell>
                                    {categories.map((c, index) => (
                                        <TableCell
                                            key={c.分野コード}
                                            align="center"
                                            colSpan={c.設問.length + 1}
                                            title={c.分野名}
                                            sx={{
                                                ...headCellSx,
                                                color: "primary.main",
                                                bgcolor: "background.paper",
                                            }}
                                        >
                                            分野{index + 1}（{c.配点}）
                                        </TableCell>
                                    ))}
                                    <TableCell
                                        rowSpan={2}
                                        align="center"
                                        sx={{
                                            ...headCellSx,
                                            minWidth: 48,
                                        }}
                                    >
                                        合計
                                        <Box sx={{ fontSize: 9, fontWeight: 400 }}>/{fullScore}</Box>
                                    </TableCell>
                                </TableRow>
                                {/* 見出し2行目: 設問コード（下に小さく配点）と、分野ごとの「計」 */}
                                <TableRow>
                                    {categories.flatMap(c => [
                                        ...c.設問.map(q => (
                                            <TableCell
                                                key={getQuestionId(c.分野コード, q.設問コード)}
                                                align="center"
                                                title={q.設問見出 ?? q.設問内容}
                                                sx={{
                                                    ...headCellSx,
                                                    top: HEAD_ROW1_HEIGHT,
                                                    minWidth: 34,
                                                }}
                                            >
                                                {q.設問コード}
                                                <Box sx={{ fontSize: 9, fontWeight: 400 }}>{q.配点}</Box>
                                            </TableCell>
                                        )),
                                        <TableCell
                                            key={`${c.分野コード}/total`}
                                            align="center"
                                            sx={{
                                                ...headCellSx,
                                                top: HEAD_ROW1_HEIGHT,
                                                minWidth: 36,
                                            }}
                                        >
                                            計
                                        </TableCell>,
                                    ])}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {companies.map(c => {
                                    // 分野ごとの小計と、全体の合計
                                    const categoryTotals = categories.map(category =>
                                        category.設問.reduce(
                                            (total, question) => total + getScore(
                                                category.分野コード,
                                                question.設問コード,
                                                c.企業コード,
                                            ),
                                            0,
                                        ),
                                    )
                                    const total = categoryTotals.reduce((sum, score) => sum + score, 0)

                                    return (
                                        <TableRow
                                            key={c.企業コード}
                                        >
                                            <TableCell
                                                component="th"
                                                scope="row"
                                                sx={{
                                                    ...bodyCellSx,
                                                    pl: 1,
                                                    position: "sticky",
                                                    left: 0,
                                                    zIndex: 1,
                                                    maxWidth: 170,
                                                    bgcolor: "background.paper",
                                                    fontSize: 12,
                                                    fontWeight: 700,
                                                    lineHeight: 1.3,
                                                }}
                                            >
                                                {c.会社名}
                                            </TableCell>
                                            {categories.map((category, categoryIndex) => (
                                                <Fragment
                                                    key={`${c.企業コード}/${category.分野コード}`}
                                                >
                                                    {category.設問.map(q => {
                                                        const key = getAnswerKey(
                                                            category.分野コード,
                                                            q.設問コード,
                                                            c.企業コード,
                                                        )

                                                        return (
                                                            <TableCell
                                                                key={key}
                                                                align="center"
                                                                sx={bodyCellSx}
                                                            >
                                                                <ScoreCell
                                                                    value={answers[key]}
                                                                    max={q.配点}
                                                                    label={`${c.会社名} ${q.設問コード}の点数`}
                                                                    onChange={value => updateAnswer(key, value)}
                                                                />
                                                            </TableCell>
                                                        )
                                                    })}
                                                    {/* 分野の小計（入力欄ではなく灰色の数字） */}
                                                    <TableCell
                                                        align="center"
                                                        sx={{
                                                            ...bodyCellSx,
                                                            fontSize: 11,
                                                            color: "text.disabled",
                                                        }}
                                                    >
                                                        {categoryTotals[categoryIndex]}
                                                    </TableCell>
                                                </Fragment>
                                            ))}
                                            <TableCell
                                                align="center"
                                                sx={{
                                                    ...bodyCellSx,
                                                    fontSize: 13,
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {total}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            </Block>
            {/* 入力のしかた */}
            <Box
                sx={{
                    px: 1.5,
                    py: 1,
                    borderRadius: 1,
                    bgcolor: "#eef3fb",
                }}
            >
                <Body
                    sx={{
                        fontSize: 12,
                    }}
                >
                    <Box component="span" sx={{ fontWeight: 700, mr: 1 }}>入力のしかた</Box>
                    各欄を選ぶと、0から配点までの選択肢が開きます。マウスで選ぶことも、キーボードで数字を入力することもできます。配点を超える数字は入力できません。
                </Body>
            </Box>
            {/* フッター: 注意書き ＋ 確認ボタン */}
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Body
                    sx={{
                        fontSize: 12,
                        color: "text.secondary",
                    }}
                >
                    コメントは「設問ごとに入力」で入力します。表示中 {companies.length}社（評価しない企業は絞り込みで非表示）
                </Body>
                {/* 確認画面はまだないので、押しても何も起きない */}
                <Button
                    variant="contained"
                    disableElevation
                >
                    入力内容を確認する
                </Button>
            </Stack>
        </Stack>
    )
}

type ScoreCellProps = {
    value: Answer
    max: number
    label: string
    onChange: (value: number | null) => void
}

// 1マス分の点数入力欄。
// ・フォーカスすると下に「0〜配点」の選択肢が開き、クリックで選べる
// ・数字キーで直接入力もできる（配点を超える数字は受け付けない）
// ・↑↓キーで1点ずつ増減、Esc / Enter で選択肢を閉じる
function ScoreCell({ value, max, label, onChange }: ScoreCellProps) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const text = value == null ? "" : value === "unanswered" ? "未" : String(value)
    const current = typeof value === "number" ? value : null

    // 入力された文字列を点数に変換する。数字以外や配点超えは無視する
    const handleInput = (input: string) => {
        const digits = input.replace(/\D/g, "")
        if (digits === "") {
            onChange(null)
            return
        }
        const score = Number(digits)
        if (score <= max) {
            onChange(score)
        }
    }

    return (
        <>
            <InputBase
                value={text}
                onChange={event => handleInput(event.target.value)}
                onFocus={event => {
                    setAnchor(event.currentTarget)
                    event.target.select()
                }}
                onBlur={() => setAnchor(null)}
                // 選択肢を選んで閉じたあと、もう一度クリックしたら開き直す
                onClick={event => setAnchor(event.currentTarget)}
                onKeyDown={event => {
                    if (event.key === "Escape" || event.key === "Enter") {
                        setAnchor(null)
                    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                        event.preventDefault()
                        const step = event.key === "ArrowUp" ? 1 : -1
                        onChange(Math.min(max, Math.max(0, (current ?? (step > 0 ? -1 : max + 1)) + step)))
                    }
                }}
                inputProps={{
                    inputMode: "numeric",
                    "aria-label": label,
                }}
                sx={{
                    width: 28,
                    height: 26,
                    border: "1px solid",
                    borderColor: anchor ? "primary.main" : "grey.300",
                    borderRadius: 0.5,
                    fontSize: 12,
                    bgcolor: "background.paper",
                    "& input": {
                        p: 0,
                        textAlign: "center",
                    },
                }}
            />
            <Popper
                open={anchor != null}
                anchorEl={anchor}
                placement="bottom"
                sx={{
                    zIndex: theme => theme.zIndex.modal,
                }}
            >
                <Paper
                    elevation={3}
                    // 選択肢を押したときに入力欄のフォーカスが外れて閉じないようにする
                    onMouseDown={event => event.preventDefault()}
                    sx={{
                        mt: 0.5,
                        py: 0.5,
                        width: 60,
                        maxHeight: 260,
                        overflowY: "auto",
                    }}
                >
                    <Box
                        sx={{
                            fontSize: 10,
                            color: "text.secondary",
                            textAlign: "center",
                            pb: 0.5,
                        }}
                    >
                        0〜{max}点
                    </Box>
                    {Array.from({ length: max + 1 }, (_, score) => (
                        <MenuItem
                            key={score}
                            dense
                            selected={score === current}
                            onClick={() => {
                                onChange(score)
                                setAnchor(null)
                            }}
                            sx={{
                                minHeight: 0,
                                py: 0.25,
                                justifyContent: "center",
                                fontSize: 12,
                                "&.Mui-selected, &.Mui-selected:hover": {
                                    bgcolor: "primary.main",
                                    color: "primary.contrastText",
                                },
                            }}
                        >
                            {score}
                        </MenuItem>
                    ))}
                </Paper>
            </Popper>
        </>
    )
}
