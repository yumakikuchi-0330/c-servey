// ============================================================
// hook.ts : 自作のカスタムフック
// 「use〜」で始まる関数の中では、他のフック（useLocation, useAtomValue など）を使える。
// 画面はここのフックを通して atom（atoms.ts）のデータを読む。
// ※ フックはコンポーネント（またはフック）の中でしか呼べない、というルールがある。
//
// 回答画面で「どの設問を表示するか」の流れ:
//   QuestionPrevNext のリンク → location.state.questionId
//   → useQuestionId（state が無ければ最初の設問）→ useQuestion（設問データ本体）
//   → Answer.tsx が表示
// ============================================================

import { startTransition, useOptimistic } from "react"
import { useAtomValue, useSetAtom } from "jotai"
import { useLocation, useParams } from "react-router"
import { answersAtom, companiesAtom, questionsAtom, questionOrderAtom, saveAnswerAtom, toAnswerKey } from "@/types/atoms.ts"
import type { Answer, AnswerLocationState, CompanyScore } from "@/types/index.ts"

// 現在の URL からヘッダーに出すタイトルを決める
// （ヘッダーにはサイト名だけを出し、部門名は出さない）
export const useTitle = () => {
    // useLocation: 現在の URL 情報（pathname = "/answer/D002" など）を取得するフック
    const { pathname } = useLocation()

    if (pathname === "/" || pathname.startsWith("/answer") || pathname.startsWith("/view")) {
        return "評価回答サイト"
    }
    return ""
}

// URL（/answer/:departmentId）から部門 ID を取り出す。
// 回答画面以降のデータはすべて部門ごとなので、データを読むフックはこれで部門 ID を決める
export const useDepartmentId = () => {
    const { departmentId } = useParams()
    if (!departmentId) {
        throw new Error("URL に部門 ID がありません")
    }
    return departmentId
}

// 企業一覧（ダイアログで決定した選択状態付き）
// 非同期 atom なので、読み込み中は外側の Suspense がローディングを表示する
export const useCompanies = () => useAtomValue(companiesAtom(useDepartmentId()))

// 分野と設問の一覧
export const useCategories = () => useAtomValue(questionsAtom(useDepartmentId()))

// 企業・設問ごとの回答（キーは "B1/Q1/A01"）
export const useAnswers = () => useAtomValue(answersAtom(useDepartmentId()))

// 設問 ID を作る: ("B1", "Q1") → "B1/Q1"
export const getQuestionId = (categoryCode: string, questionCode: string) =>
    `${categoryCode}/${questionCode}`

// 1マス分（1社 × 1設問）の回答と、それを保存する関数を返す。
// useOptimistic: 保存（API）が終わるまでの間、選んだ値を先に画面へ出しておく。
//   保存が終わると answersAtom が更新され、表示は本当の値に切り替わる。
//   保存に失敗した場合は、自動で元の値に戻る
export const useAnswer = (分野コード: string, 設問コード: string, 企業コード: string) => {
    const departmentId = useDepartmentId()
    const answers = useAnswers()
    const save = useSetAtom(saveAnswerAtom)
    const saved: Answer = answers[toAnswerKey({ 分野コード, 設問コード, 企業コード })]
        ?? { 分野コード, 設問コード, 企業コード, 点数: null, 未回答: false }
    const [answer, setOptimisticAnswer] = useOptimistic(saved)

    // 点数 / 未回答 / 未入力（点数 null）のどれかを受け取って保存する
    const update = (value: Pick<Answer, "点数" | "未回答">) => {
        const next = { ...saved, ...value }
        startTransition(async () => {
            setOptimisticAnswer(next)
            await save(departmentId, next)
        })
    }

    return [answer, update] as const
}

// 表示中の設問ID
// QuestionPrevNext のリンクが location.state に入れた questionId を読む。
// 直接 /answer/:departmentId を開いたときなど state が無ければ、全設問の並びの先頭（最初の設問）にする
export const useQuestionId = () => {
    const order = useAtomValue(questionOrderAtom(useDepartmentId()))
    // state の型は react-router では unknown なので、as で AnswerLocationState として扱う
    const state = useLocation().state as AnswerLocationState
    return state?.questionId ?? order[0]
}
// 前後の設問ID
// 全設問の並びの中で、今の設問の1つ前と1つ後ろを返す（無ければ undefined → ボタンが押せなくなる）
export const useQuestionNavigation = () => {
    const order = useAtomValue(questionOrderAtom(useDepartmentId()))
    const index = order.indexOf(useQuestionId())
    return {
        prevId: order[index - 1],
        nextId: order[index + 1],
    }
}
// 表示中の設問
// 設問 ID（"B1/Q1"）を分野コードと設問コードに分け、分野 → 設問の順に探して返す。
// 見つからなければエラーを投げる（不正な questionId が渡されたとき）
export const useQuestion = () => {
    const categories = useCategories()
    // "B1/Q1".split("/") → ["B1", "Q1"] を分割代入で受け取る
    const [categoryCode, questionCode] = useQuestionId().split("/")
    const category = categories.find(c => c.分野コード === categoryCode)
    if (!category) {
        throw new Error(`分野が見つかりません: ${categoryCode}`)
    }
    const question = category.設問.find(q => q.設問コード === questionCode)
    if (!question) {
        throw new Error(`設問が見つかりません: ${categoryCode}/${questionCode}`)
    }
    // 分野の情報をコピーし、「設問」を配列ではなく1問だけに上書きする（types/index.ts の QuestionByCategory の形）
    return { ...category, 設問: question }
}

// 回答1件の点数。「未回答」と未入力（null）は 0 点として扱う
export const getScore = (a: Answer | undefined) => a?.点数 ?? 0

// 選択中の企業ごとに、分野別の点数・合計・回答状況を集計して返す（サイドバー・一覧・確認画面で使う）
export const useCompanyScores = (): CompanyScore[] => {
    const companies = useCompanies().filter(c => c.選択)
    const categories = useCategories()
    const answers = useAnswers()
    const questionCount = categories.reduce((sum, c) => sum + c.設問.length, 0)

    return companies.map(c => {
        // その企業の全設問の回答（分野ごとの配列）
        const values = categories.map(category =>
            category.設問.map(q => answers[toAnswerKey({ 分野コード: category.分野コード, 設問コード: q.設問コード, 企業コード: c.企業コード })]),
        )
        const 分野別点数 = values.map(v => v.reduce((sum, a) => sum + getScore(a), 0))
        const 回答済み = values.flat().filter(a => a && a.点数 !== null).length

        return {
            企業コード: c.企業コード,
            会社名: c.会社名,
            分野別点数,
            合計: 分野別点数.reduce((sum, s) => sum + s, 0),
            回答済み,
            設問数: questionCount,
            未入力: questionCount - 回答済み,
        }
    })
}
