// ============================================================
// answer/Answer.tsx : 回答画面（"/answer"）
// 構成:
//   ・上段: 入力方法の切り替えボタン（answerModeAtom）＋ 入力済み項目数
//   ・企業選択バー（CompanySelectionBar）
//   ・設問ごとモード: 左に今の設問と企業ごとの点数入力欄（CompanyAnswer）、右にサイドバー（ProgressSidebar）
//   ・一覧モード: 全設問 × 全企業の表（AnswerList）
// どの設問を表示するかは hook.ts の useQuestion が location.state から決める。
// ============================================================

import { Box, Button, ButtonGroup, Divider, Stack } from "@mui/material"
import { useAtom } from "jotai"
import Block from "@/components/Block.tsx"
import { answerModeAtom } from "@/types/atoms.ts"
import AnswerList from "@/answer/AnswerList.tsx"
import CompanyAnswer from "@/answer/CompanyAnswer.tsx"
import CompanySelectionBar from "@/answer/CompanySelectionBar.tsx"
import QuestionPrevNext from "@/answer/QuestionPrevNext.tsx"
import ProgressSidebar from "@/answer/ProgressSidebar.tsx"
import { Body, H3 } from "@/types/font.ts"
import { useAnswerKeys, useCompanies, useQuestion } from "@/types/hook.ts"

// 回答画面のページ本体（router.ts で "/answer" に割り当て）

export default function Answer() {
    const companies = useCompanies() // 全企業（選択していない企業も含む）
    // useAtom: atom の [値, 更新関数] を受け取る（useState の共有版のようなもの）
    const [mode, setMode] = useAtom(answerModeAtom) // "question" = 設問ごと / "list" = 一覧
    const data = useQuestion() // 今表示する1問（分野情報付き）。どの設問かは location.state で決まる
    const { getQuestionId } = useAnswerKeys()
    const questionId = getQuestionId(data.分野コード, data.設問.設問コード) // 例: "B1/Q1"
    return (
        <Stack
            sx={{
                gap: 2,
                width: "100%",
                maxWidth: 1248,
            }}
        >
            {/* ---- 上段: 入力方法の切り替え ＋ 入力済み数 ---- */}
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                {/* ButtonGroup: ボタンをくっつけて1つのグループとして表示する。
                    選ばれていない（outlined の）ボタンは背景を白にしてグレーの背景から浮かせる */}
                <ButtonGroup
                    variant="outlined"
                    size="large"
                    disableElevation
                    aria-label="入力方法"
                    sx={{
                        "& .MuiButton-outlined:not(:hover)": {
                            bgcolor: "background.paper",
                        }
                    }}
                >
                    {/* 選ばれているモードのボタンだけ塗りつぶし（contained）にする。
                        押すと answerModeAtom が変わり、下段の表示が切り替わる */}
                    <Button

                        variant={mode === "question" ? "contained" : "outlined"}
                        onClick={() => setMode("question")}
                    >
                        設問ごとに入力
                    </Button>
                    <Button
                        variant={mode === "list" ? "contained" : "outlined"}
                        onClick={() => setMode("list")}
                    >
                        一覧で入力
                    </Button>
                </ButtonGroup>
                <Body
                    sx={{
                        color: "text.primary",
                    }}
                >
                    {/* 今は固定の文字（仮） */}
                    入力済み 180 / 266 項目
                </Body>
            </Stack>
            {/* ---- 企業選択バー（「評価する企業を選ぶ」ダイアログもこの中） ---- */}
            <CompanySelectionBar
                companies={companies}
            />
            {/* ---- 下段: 一覧モードなら表、設問ごとモードなら左に回答カード・右にサイドバー ---- */}
            <Stack
                direction="row"
                sx={{
                    gap: 3,
                }}
            >
                {mode === "list" ? (
                    <AnswerList />
                ) : (
                    <Block
                        sx={{
                            width: 904,
                            height: 880,
                        }}
                    >
                        {/* CSS Grid で縦に2段に分ける。
                            1段目: auto = 中身の高さ（設問文エリア）
                            2段目: minmax(0, 1fr) = 残りの高さ全部（企業の入力欄エリア）。
                            minmax(0, ...) と minHeight: 0 は、中身が多いときに枠からはみ出さず
                            下の overflowY: "auto" でスクロールさせるために必要 */}
                        <Box
                            sx={{
                                height: "100%",
                                minHeight: 0,
                                display: "grid",
                                gridTemplateRows: "auto minmax(0, 1fr)",
                            }}
                        >
                            {/* 1段目: 設問文（左）と 前へ/次へボタン（右） */}
                            <Stack
                                direction="row"
                                sx={{
                                    justifyContent: "space-between",
                                    alignItems: "flex-start",
                                    gap: 2,
                                }}
                            >
                                <Stack
                                    sx={{
                                        rowGap: 1,
                                    }}
                                >
                                    <Body>{data.分野名}（{data.配点}点）</Body>
                                    {data.設問.設問見出 && <H3>{data.設問.設問見出}</H3>}
                                    <Body>{data.設問.設問内容}</Body>
                                </Stack>
                                {/* 押すと location.state の設問 ID が変わり、useQuestion が別の設問を返す */}
                                <QuestionPrevNext />
                            </Stack>
                            {/* 2段目: 企業ごとの入力欄。多ければこの中だけスクロールする。
                                divider を指定すると、子要素の「間」にだけ区切り線が入る（最後の後ろには入らない） */}
                            <Stack
                                divider={<Divider />}
                                sx={{
                                    borderTop: theme => `1px solid ${theme.palette.divider}`,
                                    minHeight: 0,
                                    overflowY: "auto",
                                    pr: 1,
                                }}
                            >
                                {/* 選択中の企業だけに絞り込んで、1社ずつ入力欄を表示 */}
                                {companies.filter(c => c.選択).map(c => (
                                    <CompanyAnswer
                                        key={c.企業コード}
                                        companyId={c.企業コード}
                                        questionId={questionId}
                                        maxScore={data.設問.配点}
                                        hasComment={data.設問.コメントあり}
                                    />
                                ))}
                            </Stack>
                        </Box>
                    </Block>
                )}
                {/* 右側のサイドバーは設問ごとモードのときだけ表示 */}
                {mode === "question" && <ProgressSidebar />}
            </Stack>
        </Stack>
    )
}
