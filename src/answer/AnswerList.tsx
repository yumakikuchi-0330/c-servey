import { Autocomplete, Box, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from "@mui/material"
import { indigo } from "@mui/material/colors"
import { Fragment, useState } from "react"
import { useNavigate } from "react-router"
import Block from "@/components/Block.tsx"
import { Bold, Caption, CaptionTitle, Small } from "@/types/font.ts"
import { getQuestionId, getScore, useAnswer, useAnswers, useCategories, useCompanies, useDepartmentId } from "@/types/hook.ts"
import { toAnswerKey } from "@/types/atoms.ts"
import type { Answer } from "@/types/index.ts"

// 行の高さ。見出し1行目（分野）は、2行目の見出しをこの分だけ下にずらして固定するのにも使う
const HEAD_ROW1_HEIGHT = 28
const HEAD_ROW2_HEIGHT = 36
const BODY_ROW_HEIGHT = 40

export default function AnswerList() {
    const navigate = useNavigate()
    const departmentId = useDepartmentId()
    const companies = useCompanies().filter(c => c.選択) // 選択中の企業だけ（表の行になる）
    const categories = useCategories()                    // 分野と設問（表の列になる）
    const answers = useAnswers()
    // 全分野の配点の合計（合計列の見出しに "/100" のように出す）
    const fullScore = categories.reduce((sum, c) => sum + c.配点, 0)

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
            >
                {/* 1段目: 説明文、2段目: 表（多ければこの中だけスクロール） */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateRows: "auto minmax(0, 1fr)",
                        rowGap: 1.5,
                        height: "100%",
                    }}
                >
                    <Caption>
                        各欄に点数を入力します。Tab キーで右の欄へ移動します。見出しの「数字」は配点です。
                    </Caption>
                    <TableContainer
                        sx={{
                            overflow: "auto",
                        }}
                    >
                        {/* セルの余白はここでまとめて消し、行の高さは各 TableRow で決める */}
                        <Table
                            size="small"
                            stickyHeader
                            aria-label="設問一覧で入力"
                            sx={{
                                borderCollapse: "separate",
                                "& .MuiTableCell-root": {
                                    py: 0,
                                    px: 0.25,
                                    borderColor: "grey.100",
                                },
                                "& .MuiTableCell-head": {
                                    bgcolor: "grey.100",
                                },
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
                                            minWidth: 170,
                                            pl: 1,
                                            left: 0,
                                            zIndex: 4,
                                        }}
                                    >
                                        <CaptionTitle>企業</CaptionTitle>
                                    </TableCell>
                                    {categories.map((c, index) => (
                                        <TableCell
                                            key={c.分野コード}
                                            align="center"
                                            colSpan={c.設問.length + 1}
                                            title={c.分野名}
                                        >
                                            <CaptionTitle>分野{index + 1}（{c.配点}）</CaptionTitle>
                                        </TableCell>
                                    ))}
                                    <TableCell
                                        rowSpan={2}
                                        align="center"
                                        sx={{
                                            minWidth: 48,
                                        }}
                                    >
                                        <CaptionTitle>合計</CaptionTitle>
                                        <Small>/{fullScore}</Small>
                                    </TableCell>
                                </TableRow>
                                {/* 見出し2行目: 設問コード（下に小さく配点）と、分野ごとの「計」 */}
                                <TableRow
                                    sx={{
                                        height: HEAD_ROW2_HEIGHT,
                                        "& .MuiTableCell-root": {
                                            top: HEAD_ROW1_HEIGHT,
                                        },
                                    }}
                                >
                                    {categories.flatMap(c => [
                                        ...c.設問.map(q => (
                                            <TableCell
                                                key={getQuestionId(c.分野コード, q.設問コード)}
                                                align="center"
                                                title={q.設問見出 ?? q.設問内容}
                                                sx={{
                                                    minWidth: 40,
                                                }}
                                            >
                                                <CaptionTitle>{q.設問コード}</CaptionTitle>
                                                <Small>{q.配点}</Small>
                                            </TableCell>
                                        )),
                                        <TableCell
                                            key={`${c.分野コード}/total`}
                                            align="center"
                                            sx={{
                                                minWidth: 36,
                                            }}
                                        >
                                            <CaptionTitle>計</CaptionTitle>
                                        </TableCell>,
                                    ])}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {companies.map(c => {
                                    // 分野ごとの小計と、全体の合計
                                    const categoryTotals = categories.map(category =>
                                        category.設問.reduce(
                                            (total, q) => total + getScore(answers[toAnswerKey({
                                                分野コード: category.分野コード,
                                                設問コード: q.設問コード,
                                                企業コード: c.企業コード,
                                            })]),
                                            0,
                                        ),
                                    )
                                    const total = categoryTotals.reduce((sum, score) => sum + score, 0)

                                    return (
                                        <TableRow
                                            key={c.企業コード}
                                            sx={{
                                                height: BODY_ROW_HEIGHT,
                                            }}
                                        >
                                            {/* 会社名は横スクロールしても左端に固定する */}
                                            <TableCell
                                                component="th"
                                                scope="row"
                                                sx={{
                                                    pl: 1,
                                                    position: "sticky",
                                                    left: 0,
                                                    zIndex: 1,
                                                    maxWidth: 170,
                                                    bgcolor: "background.paper",
                                                }}
                                            >
                                                <CaptionTitle>{c.会社名}</CaptionTitle>
                                            </TableCell>
                                            {categories.map((category, categoryIndex) => (
                                                <Fragment
                                                    key={`${c.企業コード}/${category.分野コード}`}
                                                >
                                                    {category.設問.map(q => (
                                                        <TableCell
                                                            key={q.設問コード}
                                                            align="center"
                                                        >
                                                            <ScoreCell
                                                                分野コード={category.分野コード}
                                                                設問コード={q.設問コード}
                                                                企業コード={c.企業コード}
                                                                max={q.配点}
                                                                label={`${c.会社名} ${q.設問コード}の点数`}
                                                            />
                                                        </TableCell>
                                                    ))}
                                                    {/* 分野の小計（入力欄ではなく灰色の数字） */}
                                                    <TableCell
                                                        align="center"
                                                    >
                                                        <Small>{categoryTotals[categoryIndex]}</Small>
                                                    </TableCell>
                                                </Fragment>
                                            ))}
                                            <TableCell
                                                align="center"
                                            >
                                                <Bold>{total}</Bold>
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
            <Stack
                direction="row"
                sx={{
                    gap: 1,
                    px: 1.5,
                    py: 1,
                    borderRadius: 1,
                    bgcolor: indigo[50],
                }}
            >
                <CaptionTitle>入力のしかた</CaptionTitle>
                <Caption>
                    各欄に 0 から配点までの数字を入力し、Enter / Tab で確定します。欄を選ぶと「未回答」も選べます。配点を超える数字は入力できません。
                </Caption>
            </Stack>
            {/* フッター: 注意書き ＋ 確認ボタン */}
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Caption>
                    コメントは「設問ごとに入力」で入力します。表示中 {companies.length}社（評価しない企業は絞り込みで非表示）
                </Caption>
                {/* 押すと確認画面へ移動する */}
                <Button
                    variant="contained"
                    disableElevation
                    onClick={() => navigate(`/answer/${departmentId}/confirm`)}
                >
                    入力内容を確認する
                </Button>
            </Stack>
        </Stack>
    )
}

// 「未回答」の選択肢。表示は「未回答」、値は 0（点数として扱うときは 0 点）
type UnansweredOption = {
    label: string
    value: number
}
const UNANSWERED: UnansweredOption = { label: "未回答", value: 0 }

// 欄に表示する文字。入力した数字はそのまま、「未回答」を選んだ後は狭いので「未」と表示する
const getOptionLabel = (option: string | UnansweredOption) =>
    typeof option === "string" ? option : "未"

// 回答から Autocomplete の value を作る: 未回答 → 選択肢 / 点数 → 文字列 / 未入力 → null
const toValue = (a: Answer) => {
    if (a.未回答) {
        return UNANSWERED
    }
    return a.点数 === null ? null : String(a.点数)
}

type ScoreCellProps = {
    分野コード: string
    設問コード: string
    企業コード: string
    max: number   // 配点（入力できる最大の点数）
    label: string // 読み上げ用のラベル
}

function ScoreCell({ 分野コード, 設問コード, 企業コード, max, label }: ScoreCellProps) {
    const [answer, update] = useAnswer(分野コード, 設問コード, 企業コード)
    const value = toValue(answer)
    // 欄に入力中の文字。value が変わったときは Autocomplete が "reset" で表示用の文字に戻す
    const [inputValue, setInputValue] = useState(value === null ? "" : getOptionLabel(value))

    // 確定した値を回答に変換して保存する（変わっていなければ何もしない）
    const handleChange = (newValue: string | UnansweredOption | null) => {
        if (newValue === null) {
            update({ 点数: null, 未回答: false })
        } else if (typeof newValue !== "string" || newValue === getOptionLabel(UNANSWERED)) {
            if (!answer.未回答) {
                update({ 点数: UNANSWERED.value, 未回答: true })
            }
        } else if (Number(newValue) !== answer.点数 || answer.未回答) {
            update({ 点数: Number(newValue), 未回答: false })
        }
    }

    return (
        <Autocomplete
            freeSolo
            autoSelect // フォーカスが外れたとき、入力中の数字で確定する
            options={[UNANSWERED]}
            value={value}
            inputValue={inputValue}
            onChange={(_, newValue) => handleChange(newValue)}
            onInputChange={(_, newInput, reason) => {
                // 手入力は「空」か「0〜配点の数字」だけ受け付ける
                if (reason === "input" && newInput !== "" && !(/^\d+$/.test(newInput) && Number(newInput) <= max)) {
                    return
                }
                setInputValue(newInput)
            }}
            getOptionLabel={getOptionLabel}
            // 数字を入力し始めたら選択肢（未回答）は閉じる
            filterOptions={(options, state) => /^\d/.test(state.inputValue) ? [] : options}
            renderOption={(props, option) => {
                const { key, ...rest } = props
                return (
                    <li
                        key={key}
                        {...rest}
                    >
                        {option.label}
                    </li>
                )
            }}
            forcePopupIcon={false}
            clearIcon={null}
            renderInput={params => (
                <TextField
                    {...params}
                    slotProps={{
                        ...params.slotProps,
                        htmlInput: {
                            ...params.slotProps.htmlInput,
                            inputMode: "numeric",
                            "aria-label": label,
                        },
                    }}
                />
            )}
            slotProps={{
                popper: {
                    placement: "bottom",
                    sx: {
                        minWidth: 72, // 入力欄が狭いので、選択肢の幅は別に確保する
                    },
                },
            }}
            sx={{
                display: "inline-block", // セルの align="center" で中央に並ぶようにする
                width: 32,
                "& .MuiOutlinedInput-root": {
                    height: 26,
                    p: "0 !important",
                    fontSize: 12,
                    bgcolor: "background.paper",
                },
                "& .MuiOutlinedInput-root .MuiAutocomplete-input": {
                    p: 0,
                    textAlign: "center",
                },
            }}
        />
    )
}
