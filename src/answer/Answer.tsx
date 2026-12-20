// ============================================================
// answer/Answer.tsx : 回答画面（"/answer"）
// 構成:
//   ・上段: 入力方法の切り替えボタン ＋ 入力済み項目数
//   ・企業選択バー（CompanySelectionBar）
//   ・左: 今の設問と、企業ごとの点数入力欄（CompanyAnswer）を並べたカード
//   ・右: 企業別の合計点などのサイドバー（ProgressSidebar）
// ============================================================

import { Box, Button, ButtonGroup, Divider, Stack } from "@mui/material"
import { Fragment } from "react"
import { useAtom } from "jotai"
import Block from "@/components/Block.tsx"
import { answerNavigationAtom } from "@/types/atoms.ts"
import AnswerList from "@/answer/AnswerList.tsx"
import CompanyAnswer from "@/answer/CompanyAnswer.tsx"
import CompanySelectionBar from "@/answer/CompanySelectionBar.tsx"
import QuestionPrevNext from "@/answer/QuestionPrevNext.tsx"
import ProgressSidebar from "@/answer/ProgressSidebar.tsx"
import { Body, H3 } from "@/types/font.ts"
import { useCompanies, useQuestion } from "@/types/hook.ts"
import NotFound from "@/answer/NotFound"

export default function Answer() {
    const companies = useCompanies() // 全企業（選択していない企業も含む）
    // useAtom: atom の [値, 更新関数] を受け取る（useState の共有版のようなもの）
    const [navigation, setNavigation] = useAtom(answerNavigationAtom)
    const data = useQuestion() // 今表示する1問（分野情報付き）
    if (!data) {
        return <NotFound />
    }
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
                {/* ButtonGroup: ボタンをくっつけて1つのグループとして表示する */}
                <ButtonGroup
                    variant="outlined"
                    size="small"
                    disableElevation
                    aria-label="入力方法" // 読み上げソフト向けの説明（アクセシビリティ）
                >
                    {/* 選ばれているモードのボタンだけ塗りつぶし（contained）にする。
                        setNavigation に関数を渡すと、current（今の値）を元に新しい値を作れる。
                        ...current で他のプロパティはそのまま残し、mode だけ書き換える
                        （状態は直接書き換えず、新しいオブジェクトを作るのが React のルール）
                        mode が "list" のときは、下段が一覧入力（AnswerList）に切り替わる */}
                    <Button
                        variant={navigation.mode === "question" ? "contained" : "outlined"}
                        onClick={() => setNavigation(current => ({
                            ...current,
                            mode: "question",
                        }))}
                    >
                        設問ごとに入力
                    </Button>
                    <Button
                        variant={navigation.mode === "list" ? "contained" : "outlined"}
                        onClick={() => setNavigation(current => ({
                            ...current,
                            mode: "list",
                        }))}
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
            {/* ---- 企業選択バー ---- */}
            <CompanySelectionBar
                companies={companies}
            />
            {/* ---- 下段: 一覧入力モードなら表、設問ごとモードなら左に回答カード・右にサイドバー ---- */}
            {navigation.mode === "list" ? (
                <AnswerList />
            ) : (
            <Stack
                direction="row"
                sx={{
                    gap: 3,
                }}
            >
                <Block
                    sx={{
                        width: 904,
                        height: 880,
                    }}
                    contentSx={{
                        p: 2,
                        height: "100%",
                    }}
                >
                    {/* CSS Grid で縦に2段に分ける。
                        1段目: 150px 固定（設問文エリア）
                        2段目: minmax(0, 1fr) = 残りの高さ全部（企業の入力欄エリア）。
                        minmax(0, ...) と minHeight: 0 は、中身が多いときに枠からはみ出さず
                        下の overflowY: "auto" でスクロールさせるために必要 */}
                    <Box
                        sx={{
                            height: "100%",
                            minHeight: 0,
                            display: "grid",
                            gridTemplateRows: "150px minmax(0, 1fr)",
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
                            {/* 今の設問 ID（例: "B1/Q1"）を渡す */}
                            <QuestionPrevNext
                                questionId={`${data.分野コード}/${data.設問.設問コード}`}
                            />
                        </Stack>
                        {/* 2段目: 企業ごとの入力欄。多ければこの中だけスクロールする */}
                        <Stack
                            sx={{
                                // sx の値には theme を受け取る関数も書ける。テーマの区切り線の色で上線を引く
                                borderTop: theme => `1px solid ${theme.palette.divider}`,
                                minHeight: 0,
                                overflowY: "auto",
                                pr: 1,
                            }}
                        >
                            {/* 選択中の企業だけに絞り込んで、1社ずつ入力欄＋区切り線を表示 */}
                            {companies.filter(c => c.選択).map(c => (
                                // 2つの要素（CompanyAnswer と Divider）をまとめるために Fragment を使う。
                                // <>...</> の短縮形では key を付けられないので、Fragment と書いている
                                <Fragment
                                    key={c.企業コード}
                                >
                                    <CompanyAnswer
                                        companyId={c.企業コード}
                                        questionId={`${data.分野コード}/${data.設問.設問コード}`}
                                        maxScore={data.設問.配点}
                                        hasComment={data.設問.コメントあり}
                                    />
                                    <Divider />
                                </Fragment>
                            ))}
                        </Stack>
                    </Box>
                </Block>
                <ProgressSidebar />
            </Stack>
            )}
        </Stack>
    )
}
