// ============================================================
// answer/CompanyAnswer.tsx : 1社分の回答入力欄
// 左に会社名、右に点数ボタン（0〜満点 ＋ 未回答）と、必要ならコメント欄を表示する。
// 選んだ点数は companyAnswersAtom に保存されるので、他の画面からも参照できる。
// ============================================================

import { Stack, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material"
import { useAtom } from "jotai"
import { Body, H4 } from "@/types/font.ts"
import { useAnswerKeys, useCompanies } from "@/types/hook.ts"
import { companyAnswersAtom } from "@/types/atoms.ts"

type Props = {
    companyId: string  // 企業コード（例: "A01"）
    questionId: string // 設問 ID（例: "B1/Q1"）
    maxScore: number   // 満点（この数までの点数ボタンを作る）
    hasComment: boolean // コメント欄を出すかどうか
}

export default function CompanyAnswer({
    companyId,
    questionId,
    maxScore,
    hasComment,
}: Props) {
    // 企業コードから企業データを探す（会社名を表示するため）
    const companies = useCompanies()
    const company = companies.find(c => c.企業コード === companyId)
    // 回答を保存するときのキー（例: "B1/Q1/A01"）
    // questionId（例: "B1/Q1"）を分野コードと設問コードに分けて、useAnswerKeys でキーを作る
    const { getAnswerKey } = useAnswerKeys()
    const [categoryCode, questionCode] = questionId.split("/")
    const answerKey = getAnswerKey(categoryCode, questionCode, companyId)
    const [answers, setAnswers] = useAtom(companyAnswersAtom)
    // この企業・この設問の今の回答。まだなければ null（どのボタンも選ばれていない状態）
    const selectedOption = answers[answerKey] ?? null

    return (
        <Stack
            sx={{
                py: 2,
                gap: 2,
                flexDirection: "row",
                alignItems: "flex-start",
            }}
        >
            {/* 会社名。幅を固定して、会社ごとに入力欄の位置が揃うようにしている */}
            <H4
                sx={{
                    width: "200px",
                }}
            >
                {/* company?. : 企業が見つからなかった（undefined の）場合もエラーにならない */}
                {company?.会社名}
            </H4>
            <Stack>
                {/* 方針決まり次第フォーム操作予定 */}
                {/* ToggleButtonGroup: 押すと「選択状態」になるボタンのグループ。
                    exclusive で1つだけ選べる（ラジオボタンのような動き）。
                    value に今選ばれている値を渡すと、そのボタンが選択表示になる */}
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={selectedOption}
                    aria-label={`${company?.会社名 ?? "企業"}の評価`}
                    // 押されたボタンの value が第2引数で来る（同じボタンをもう一度押すと null）。
                    // 第1引数のイベントは使わないので "_" という名前にしている
                    onChange={(_, value: number | "unanswered" | null) => {
                        // 他の回答はそのまま残し、このキーの値だけ更新した新しいオブジェクトを作る。
                        // [answerKey]: は「変数の中身をキー名にする」書き方（計算されたプロパティ名）
                        setAnswers(current => ({
                            ...current,
                            [answerKey]: value,
                        }))
                    }}
                    // ボタンを1つずつ離して並べ、折り返せるようにするスタイル。
                    // ToggleButtonGroup はデフォルトでボタン同士がくっついて枠線が重なるので、
                    // 枠線と角丸を付け直している
                    sx={theme => ({
                        width: "100%",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 0.5,
                        "& .MuiToggleButtonGroup-grouped": {
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 1,
                        },
                        "& .MuiToggleButtonGroup-grouped:not(:first-of-type)": {
                            borderLeft: `1px solid ${theme.palette.divider}`,
                            borderRadius: 1,
                        },
                    })}
                >
                    {/* maxScoreを変更すると選択できる点数の範囲を調整可能にします。 */}
                    {/* Array.from({ length: n }, (_, i) => ...) で 0〜n-1 の連番を作るテクニック。
                        length を maxScore + 1 にして 0〜maxScore のボタンを作っている */}
                    {Array.from({ length: maxScore + 1 }, (_, score) => (
                        <ToggleButton
                            key={score}
                            value={score}
                            sx={{
                                width: 40,
                                height: 36,
                                // "&.Mui-selected" = 選択中のときのスタイル（& は自分自身を指す）
                                "&.Mui-selected": {
                                    backgroundColor: theme => theme.palette.primary.main,
                                    color: theme => theme.palette.primary.contrastText,
                                },
                                // 選択中かつマウスが乗っているとき
                                "&.Mui-selected:hover": {
                                    backgroundColor: theme => theme.palette.primary.dark,
                                },
                            }}
                        >
                            {score}
                        </ToggleButton>
                    ))}
                    {/* 「未回答」ボタン。選ぶと値は文字列 "unanswered" になる */}
                    <ToggleButton
                        value="unanswered"
                        sx={{
                            height: 36,
                            "&.Mui-selected": {
                                backgroundColor: theme => theme.palette.primary.main,
                                color: theme => theme.palette.primary.contrastText,
                            },
                            "&.Mui-selected:hover": {
                                backgroundColor: theme => theme.palette.primary.dark,
                            }
                        }}
                    >
                        未回答
                    </ToggleButton>
                </ToggleButtonGroup>
                {/* コメントありの設問のときだけコメント欄を表示。
                    ※ 入力内容はまだどこにも保存されていない（value / onChange がない） */}
                {hasComment && (
                    <Stack>
                        <Body>
                            優れている点あるいは改善が望まれる点
                            （任意・250字以内）
                        </Body>
                        <TextField
                            fullWidth
                            size="small"
                            aria-label={`${company?.会社名 ?? "企業"}のコメント`}
                        />
                    </Stack>
                )}
            </Stack>
        </Stack>
    )
}
