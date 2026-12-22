// ============================================================
// confirm/Confirm.tsx : 入力内容の確認画面（/answer/confirm）
// 企業ごとの分野別点数・合計・回答状況を表で並べ、提出前に企業間のバランスを確認する。
// 見出しをクリックするか、右上の「並び替え基準」でその項目の順に並び替えられる。
// ============================================================

import { Box, Button, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, TextField, type SxProps, type Theme } from "@mui/material"
import { indigo, red } from "@mui/material/colors"
import { useState } from "react"
import { useAtomValue } from "jotai"
import { useNavigate } from "react-router"
import Block from "@/components/Block.tsx"
import { questionsAtom } from "@/types/atoms.ts"
import { Body, H2 } from "@/types/font.ts"
import { useCompanyScores } from "@/types/hook.ts"
import type { CompanyScore } from "@/types/index.ts"

// 並び替えの対象。"total" = 合計 / "name" = 企業名 / "answered" = 回答済み / "error" = エラー / それ以外 = 分野コード
type SortKey = string
type SortOrder = "asc" | "desc"
// 今の並び替え状態（どの項目を・どちらの向きで）
type Sort = {
    key: SortKey
    order: SortOrder
}

// 見出しセルの共通スタイル
const headCellSx = {
    py: 1.5,
    fontSize: 13,
    fontWeight: 700,
    color: "text.secondary",
    bgcolor: "background.paper",
    lineHeight: 1.3,
} as const

// 見出しの下に小さく出す補足（配点など）
const subLabelSx = {
    fontSize: 10,
    fontWeight: 400,
    color: "text.disabled",
} as const

// 合計列の背景色（列全体を薄く塗って目立たせる）
const TOTAL_BG = indigo[50]
// 「入力エラーはありません」のメッセージの背景色（合計列とは用途が違うので分けている）
const NO_ERROR_BG = indigo[50]

export default function Confirm() {
    const navigate = useNavigate()
    const categories = useAtomValue(questionsAtom)
    const scores = useCompanyScores()
    const [sort, setSort] = useState<Sort>({ key: "total", order: "desc" })

    const fullScore = categories.reduce((sum, c) => sum + c.配点, 0)
    const errorCount = scores.reduce((sum, s) => sum + s.未入力, 0)

    // 並び替えに使う値を取り出す
    const getSortValue = (s: CompanyScore): number | string => {
        switch (sort.key) {
            case "total": return s.合計
            case "name": return s.会社名
            case "answered": return s.回答済み
            case "error": return s.未入力
            default: {
                const index = categories.findIndex(c => c.分野コード === sort.key)
                return s.分野別点数[index] ?? 0
            }
        }
    }
    // 元の配列を壊さないように toSorted でコピーして並び替える。同点なら企業コード順
    const sortedScores = scores.toSorted((a, b) => {
        const va = getSortValue(a)
        const vb = getSortValue(b)
        const diff = typeof va === "number" && typeof vb === "number"
            ? va - vb
            : String(va).localeCompare(String(vb), "ja")
        return (sort.order === "asc" ? diff : -diff) || a.企業コード.localeCompare(b.企業コード)
    })

    // 並び替え基準のプルダウンに出す選択肢（見出しクリックで選べる組み合わせをすべて含める）
    const sortOptions: (Sort & { label: string })[] = [
        { key: "total", order: "desc", label: "合計（高い順）" },
        { key: "total", order: "asc", label: "合計（低い順）" },
        ...categories.flatMap((c, i) => [
            { key: c.分野コード, order: "desc" as const, label: `分野${i + 1}（高い順）` },
            { key: c.分野コード, order: "asc" as const, label: `分野${i + 1}（低い順）` },
        ]),
        { key: "name", order: "asc", label: "企業名（昇順）" },
        { key: "name", order: "desc", label: "企業名（降順）" },
        { key: "answered", order: "desc", label: "回答済み（多い順）" },
        { key: "answered", order: "asc", label: "回答済み（少ない順）" },
        { key: "error", order: "desc", label: "エラー（多い順）" },
        { key: "error", order: "asc", label: "エラー（少ない順）" },
    ]

    // 見出しクリック: 同じ列なら昇順・降順を入れ替え、別の列なら初期の向き（企業名は昇順、他は高い順）にする
    const handleSort = (key: SortKey) => {
        setSort(current => current.key === key
            ? { key, order: current.order === "asc" ? "desc" : "asc" }
            : { key, order: key === "name" ? "asc" : "desc" })
    }

    // 控えを CSV で保存する。先頭に BOM を付けて Excel でも文字化けしないようにする
    const downloadCsv = () => {
        const header = ["企業コード", "企業", ...categories.map((c, i) => `分野${i + 1}（${c.配点}）`), `合計（${fullScore}）`, "回答済み", "設問数", "未入力"]
        const rows = sortedScores.map(s => [s.企業コード, s.会社名, ...s.分野別点数, s.合計, s.回答済み, s.設問数, s.未入力])
        const csv = [header, ...rows]
            .map(r => r.map(v => `"${String(v).replaceAll('"', '""')}"`).join(","))
            .join("\r\n")
        const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv" }))
        const a = document.createElement("a")
        a.href = url
        a.download = "回答控え.csv"
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <Stack
            sx={{
                gap: 2,
                width: "100%",
                maxWidth: 1248,
            }}
        >
            <Block
                contentSx={{
                    p: 4,
                    "&:last-child": {
                        pb: 4,
                    },
                }}
            >
                <Stack
                    sx={{
                        gap: 3,
                    }}
                >
                    {/* タイトルと並び替え基準 */}
                    <Stack
                        direction="row"
                        sx={{
                            justifyContent: "space-between",
                            alignItems: "flex-end",
                            gap: 2,
                        }}
                    >
                        <Stack
                            sx={{
                                gap: 0.5,
                            }}
                        >
                            <H2>入力内容の確認</H2>
                            <Body
                                sx={{
                                    color: "text.secondary",
                                }}
                            >
                                企業間のバランスをご確認ください。見出しを押すと、その項目で並び替えます。
                            </Body>
                        </Stack>
                        <Stack
                            direction="row"
                            sx={{
                                alignItems: "center",
                                gap: 1.5,
                            }}
                        >
                            <Body
                                sx={{
                                    fontSize: 12,
                                    color: "text.secondary",
                                }}
                            >
                                並び替え基準
                            </Body>
                            <TextField
                                select
                                size="small"
                                value={`${sort.key}:${sort.order}`}
                                onChange={e => {
                                    const [key, order] = e.target.value.split(":")
                                    setSort({ key, order: order as SortOrder })
                                }}
                                slotProps={{
                                    htmlInput: {
                                        "aria-label": "並び替え基準",
                                    },
                                }}
                                sx={{
                                    width: 220,
                                    "& .MuiInputBase-root": {
                                        fontSize: 14,
                                    },
                                }}
                            >
                                {sortOptions.map(o => (
                                    <MenuItem
                                        key={`${o.key}:${o.order}`}
                                        value={`${o.key}:${o.order}`}
                                    >
                                        {o.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Stack>
                    </Stack>

                    {/* 企業ごとの集計表（多ければこの中だけスクロール） */}
                    <Box
                        sx={{
                            border: theme => `1px solid ${theme.palette.divider}`,
                            borderRadius: 2,
                            px: 2,
                        }}
                    >
                        <TableContainer
                            sx={{
                                maxHeight: 560,
                            }}
                        >
                            <Table
                                stickyHeader
                                aria-label="入力内容の確認"
                            >
                                <TableHead>
                                    <TableRow>
                                        <SortableHead
                                            sort={sort}
                                            onSort={handleSort}
                                            sortKey="name"
                                            label="企業"
                                            align="left"
                                            sx={{ minWidth: 240 }}
                                        />
                                        {categories.map((c, i) => (
                                            <SortableHead
                                                sort={sort}
                                                onSort={handleSort}
                                                key={c.分野コード}
                                                sortKey={c.分野コード}
                                                label={`分野${i + 1}`}
                                                sub={`/${c.配点}`}
                                            />
                                        ))}
                                        <SortableHead
                                            sort={sort}
                                            onSort={handleSort}
                                            sortKey="total"
                                            label="合計"
                                            sub={`/${fullScore}`}
                                            sx={{ bgcolor: TOTAL_BG, color: "primary.main" }}
                                        />
                                        <SortableHead
                                            sort={sort}
                                            onSort={handleSort}
                                            sortKey="answered"
                                            label="回答済み"
                                            sub="設問数"
                                            align="center"
                                        />
                                        <SortableHead
                                            sort={sort}
                                            onSort={handleSort}
                                            sortKey="error"
                                            label="エラー"
                                            align="center"
                                        />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {sortedScores.map(s => (
                                        <TableRow
                                            key={s.企業コード}
                                        >
                                            <TableCell
                                                component="th"
                                                scope="row"
                                                sx={{
                                                    maxWidth: 280,
                                                    fontWeight: 700,
                                                    lineHeight: 1.4,
                                                }}
                                            >
                                                {s.会社名}
                                            </TableCell>
                                            {s.分野別点数.map((score, i) => (
                                                <TableCell
                                                    key={categories[i]?.分野コード ?? i}
                                                    align="right"
                                                >
                                                    {score}
                                                </TableCell>
                                            ))}
                                            <TableCell
                                                align="right"
                                                sx={{
                                                    bgcolor: TOTAL_BG,
                                                    fontSize: 16,
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {s.合計}
                                            </TableCell>
                                            <TableCell
                                                align="center"
                                            >
                                                {s.回答済み} / {s.設問数}
                                            </TableCell>
                                            <TableCell
                                                align="center"
                                                sx={{
                                                    color: s.未入力 > 0 ? "error.main" : "text.disabled",
                                                    fontWeight: s.未入力 > 0 ? 700 : 400,
                                                }}
                                            >
                                                {s.未入力 > 0 ? `未入力 ${s.未入力}` : "–"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>

                    {/* 入力エラーの有無 */}
                    <Box
                        sx={{
                            px: 2,
                            py: 1.5,
                            borderRadius: 1,
                            bgcolor: errorCount > 0 ? red[50] : NO_ERROR_BG,
                            color: errorCount > 0 ? "error.main" : "text.primary",
                        }}
                    >
                        <Body>
                            {errorCount > 0
                                ? `未入力の欄が ${errorCount} 件あります。点数を選ぶか「未回答」を選んでから提出してください。`
                                : "入力エラーはありません。未回答の欄は評価対象外として扱われ、平均点の計算に含まれません。"}
                        </Body>
                    </Box>

                    {/* フッター: 戻る・控えの保存（左）と、提出（右） */}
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
                                gap: 1.5,
                            }}
                        >
                            <Button
                                variant="outlined"
                                onClick={() => navigate("/answer")}
                            >
                                入力画面に戻る
                            </Button>
                            {/* ブラウザの印刷ダイアログを開く。保存先に「PDF に保存」を選ぶと PDF になる */}
                            <Button
                                variant="outlined"
                                onClick={() => window.print()}
                            >
                                控えを PDF で保存
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={downloadCsv}
                            >
                                控えを CSV で保存
                            </Button>
                        </Stack>
                        <Stack
                            direction="row"
                            sx={{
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
                                提出後も、回答期限までは修正して再提出できます。
                            </Body>
                            {/* 提出 API はまだないので、押しても何も起きない。未入力があるときは押せない */}
                            <Button
                                variant="contained"
                                size="large"
                                disableElevation
                                disabled={errorCount > 0}
                                sx={{
                                    px: 4,
                                    fontWeight: 700,
                                }}
                            >
                                この部門の回答を提出する
                            </Button>
                        </Stack>
                    </Stack>
                </Stack>
            </Block>
        </Stack>
    )
}

type SortableHeadProps = {
    sortKey: SortKey
    label: string
    sub?: string // 見出しの下に小さく出す補足（配点など）
    align?: "left" | "right" | "center"
    sx?: SxProps<Theme> // 見出しセルに追加するスタイル（Block と同じ型）
    sort: Sort
    onSort: (key: SortKey) => void
}

// 並び替え可能な見出しセル。押すと onSort でその列の並び替えを依頼する
function SortableHead({ sortKey, label, sub, align = "right", sx, sort, onSort }: SortableHeadProps) {
    const active = sort.key === sortKey
    return (
        <TableCell
            align={align}
            sortDirection={active ? sort.order : false}
            // sx は配列でも渡せる（後ろほど優先）。SxProps は配列・関数のこともあるので、配列に揃えてから並べる
            sx={[
                headCellSx,
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        >
            <TableSortLabel
                active={active}
                direction={active ? sort.order : "desc"}
                onClick={() => onSort(sortKey)}
            >
                <Stack
                    sx={{
                        alignItems: align === "left" ? "flex-start" : align === "center" ? "center" : "flex-end",
                    }}
                >
                    {label}
                    {sub && <Box sx={subLabelSx}>{sub}</Box>}
                </Stack>
            </TableSortLabel>
        </TableCell>
    )
}
