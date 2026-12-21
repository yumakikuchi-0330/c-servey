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
import NotFound from "@/answer/NotFound.tsx"

export default function Answer() {
    const companies = useCompanies()
    const [navigation, setNavigation] = useAtom(answerNavigationAtom)
    const data = useQuestion()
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
                {navigation.mode === "list" ? (
                    <AnswerList />
                ) : (
                    <Block
                        sx={{ width: 904, height: 880 }}
                    >
                        <Box
                            sx={{
                                height: "100%",
                                minHeight: 0,
                                display: "grid",
                                gridTemplateRows: "150px minmax(0, 1fr)",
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
                                <QuestionPrevNext
                                    questionId={`${data.分野コード}/${data.設問.設問コード}`}
                                />
                            </Stack>
                            <Stack
                                sx={{
                                    borderTop: theme => `1px solid ${theme.palette.divider}`,
                                    minHeight: 0,
                                    overflowY: "auto",
                                    pr: 1,
                                    "& > .MuiDivider-root:last-child": {
                                        display: "none",
                                    }
                                }}
                            >
                                {companies.filter(c => c.選択).map(c => (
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
                )}
                {navigation.mode === "question" && <ProgressSidebar />}
            </Stack>
        </Stack>
    )
}
