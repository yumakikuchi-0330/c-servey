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

export default function Answer() {
    const companies = useCompanies()
    const [mode, setMode] = useAtom(answerModeAtom)
    const data = useQuestion()
    const { getQuestionId } = useAnswerKeys()
    const questionId = getQuestionId(data.分野コード, data.設問.設問コード)
    return (
        <Stack
            sx={{
                gap: 2,
                width: "100%",
                maxWidth: 1248,
            }}
        >
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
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
                    入力済み 180 / 266 項目
                </Body>
            </Stack>
            <CompanySelectionBar
                companies={companies}
            />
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
                        <Box
                            sx={{
                                height: "100%",
                                minHeight: 0,
                                display: "grid",
                                gridTemplateRows: "auto minmax(0, 1fr)",
                            }}
                        >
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
                                <QuestionPrevNext />
                            </Stack>
                            <Stack
                                divider={<Divider />}
                                sx={{
                                    borderTop: theme => `1px solid ${theme.palette.divider}`,
                                    minHeight: 0,
                                    overflowY: "auto",
                                    pr: 1,
                                }}
                            >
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
                {mode === "question" && <ProgressSidebar />}
            </Stack>
        </Stack>
    )
}
