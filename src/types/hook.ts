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

import { useAtomValue } from "jotai"
import { useLocation } from "react-router"
import { companiesAtom, companyAnswersAtom, questionsAtom, questionOrderAtom } from "@/types/atoms.ts"
import type { AnswerLocationState, CompanyScore } from "@/types/index.ts"

// 現在の URL からヘッダーに出すタイトルを決める
export const useTitle = () => {
    // useLocation: 現在の URL 情報（pathname = "/answer" など）を取得するフック
    const loc = useLocation()

    if (loc.pathname === "/" || loc.pathname.startsWith("/answer")) {
        return "評価回答サイト"
    }
    return ""
}

// 企業一覧（ダイアログで決定した選択状態付き）を返す。
// companiesAtom は非同期 atom なので、読み込み中は外側の Suspense がローディングを表示する
export const useCompanies = () => useAtomValue(companiesAtom)

// 設問 ID と回答のキーを作る関数をまとめて返す。
// キーの形式をここ1か所で決めているので、画面側で文字列を組み立てないこと
export const useAnswerKeys = () => {
    // 設問 ID: ("B1", "Q1") → "B1/Q1"
    const getQuestionId = (categoryCode: string, questionCode: string) =>
        `${categoryCode}/${questionCode}`

    // 回答のキー（companyAnswersAtom のキー）: ("B1", "Q1", "A01") → "B1/Q1/A01"
    const getAnswerKey = (categoryCode: string, questionCode: string, companyCode: string) =>
        `${getQuestionId(categoryCode, questionCode)}/${companyCode}`

    return {
        getQuestionId,
        getAnswerKey,
    }
}

// 表示中の設問ID
// QuestionPrevNext のリンクが location.state に入れた questionId を読む。
// 直接 /answer を開いたときなど state が無ければ、全設問の並びの先頭（最初の設問）にする
export const useQuestionId = () => {
    const order = useAtomValue(questionOrderAtom)
    // state の型は react-router では unknown なので、as で AnswerLocationState として扱う
    const state = useLocation().state as AnswerLocationState
    return state?.questionId ?? order[0]
}
// 前後の設問ID
// 全設問の並びの中で、今の設問の1つ前と1つ後ろを返す（無ければ undefined → ボタンが押せなくなる）
export const useQuestionNavigation = () => {
    const order = useAtomValue(questionOrderAtom)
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
    const categories = useAtomValue(questionsAtom)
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

// 選択中の企業ごとに、分野別の点数・合計・回答状況を集計して返す（確認画面で使う）
// 点数は数値の回答だけを足し、「未回答」や未入力は 0 点として扱う
export const useCompanyScores = (): CompanyScore[] => {
    const companies = useCompanies().filter(c => c.選択)
    const categories = useAtomValue(questionsAtom)
    const answers = useAtomValue(companyAnswersAtom)
    const { getAnswerKey } = useAnswerKeys()
    const questionCount = categories.reduce((sum, c) => sum + c.設問.length, 0)

    return companies.map(c => {
        // その企業の全設問の回答（分野ごとの配列）
        const values = categories.map(category =>
            category.設問.map(q => answers[getAnswerKey(category.分野コード, q.設問コード, c.企業コード)]),
        )
        const 分野別点数 = values.map(v => v.reduce<number>((sum, a) => sum + (typeof a === "number" ? a : 0), 0))
        const 回答済み = values.flat().filter(a => a !== null && a !== undefined).length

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
