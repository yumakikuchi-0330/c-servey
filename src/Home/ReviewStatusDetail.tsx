// ============================================================
// ReviewStatusDetail.tsx : 部門カードの中身
// 部門名・提出状態・入力数・進捗バー・日時・ボタンを表示する。
// ============================================================

import { Button, Stack, styled } from "@mui/material"
import { deepOrange, indigo } from "@mui/material/colors"
// date-fns: 日付を扱うライブラリ。format で日付を好きな形式の文字列にできる
import { format } from "date-fns"
import { ja } from "date-fns/locale" // 曜日などを日本語で出すための設定
import { useAtomValue } from "jotai"
import { useNavigate } from "react-router"
import { reviewStatusAtom } from "@/types/atoms.ts"
import { Body, H2 } from "@/types/font.ts"
import ReviewStatusBar from "./ReviewStatusBar.tsx"


type Props = {
    departmentId: string
}

// 状態を表す丸いラベル（バッジ）の共通スタイル。
// borderRadius: 9999 のように大きな値を指定すると、角が完全に丸い「ピル型」になる
const StateIcon = styled('span')({
    color: indigo[900],
    fontSize: 16,
    fontWeight: 700,
    padding: "4px 16px",
    alignSelf: "flex-start", // 親の Stack いっぱいに広がらず、左に寄せて中身の幅にする
    borderRadius: 9999,
    background: indigo[50],
})

// 「提出済み」バッジ（藍色）
const SubmittedIcon = () => <StateIcon>提出済み</StateIcon>

// 「入力中」バッジ。StateIcon の色を sx で上書きしてオレンジにしている
const DraftIcon = () => (
    <StateIcon
        sx={{
            color: deepOrange[900],
            bgcolor: deepOrange[50],
        }}
    >
        入力中
    </StateIcon>
)

// LV = Label / Value。左にラベル、右に値を並べる小さな部品。
// props の型をその場で { label: string, value: string } と書いている
const LV = ({ label, value }: { label: string, value: string }) => (
    <Stack
        direction="row"
        sx={{ justifyContent: "space-between" }} // 左右の端に寄せる
    >
        <Body>{label}</Body>
        <Body>{value}</Body>
    </Stack>
)


const ReviewStatusDetail = ({ departmentId }: Props) => {
    // atomFamily から、この部門専用の atom を取り出して値を読む。
    // 取得中は親の Block の Suspense がくるくるを表示する
    const status = useAtomValue(reviewStatusAtom(departmentId))
    const navigate = useNavigate()

    return (
        // 上の情報ブロックと下のボタンを、カードの上端・下端に分けて配置する
        <Stack
            sx={{
                height: "100%",
                justifyContent: "space-between"
            }}
        >
            <Stack
                sx={{ rowGap: 1 }}
            >
                {/* 部門名が長くて2行になっても、カードごとに位置がずれないよう高さを固定 */}
                <H2
                    sx={{ height: 66 }}
                >
                    {status.name} 部門
                </H2>
                {/* 三項演算子 条件 ? A : B で、提出済みかどうかでバッジを切り替える */}
                {status.isSubmitted ? <SubmittedIcon /> : <DraftIcon />}
                {/* テンプレートリテラル `${...}` で、値と文字を組み合わせた文字列を作る */}
                <LV
                    label="評価対象企業"
                    value={`${status.targetCount}社`}
                />
                <LV
                    label="入力済み"
                    value={`${status.entered} / ${status.total}項目`}
                />
                <ReviewStatusBar
                    enterd={status.entered}
                    total={status.total}
                />
                {/* 'M月d日 HH:mm' → 例: "6月28日 15:20" */}
                <LV
                    label={status.isSubmitted ? "提出日時" : "最終保存"}
                    value={format(status.updateAt, 'M月d日 HH:mm')}
                />
                {/* E は曜日。locale: ja を指定すると "金" のように日本語になる → "7月2日（金）17:00" */}
                <LV
                    label="回答期限"
                    value={format(status.deadline, 'M月d日（E）HH:mm', { locale: ja })}
                />
            </Stack>
            {/* 提出済み → S-08 閲覧・編集画面（未実装）、入力中 → S-04 アンケート回答画面 */}
            {status.isSubmitted ? (
                <Button
                    variant="outlined"
                    onClick={() => navigate(`/view/${departmentId}`)}
                >
                    回答内容を見る・修正する
                </Button>
            ) : (
                <Button
                    variant="contained"
                    onClick={() => navigate(`/answer/${departmentId}`)}
                >
                    回答を続ける
                </Button>
            )}
        </Stack>
    )
}

export default ReviewStatusDetail
