// ============================================================
// hook.ts : 自作のカスタムフック
// 「use〜」で始まる関数の中では、他のフック（useLocation, useAtomValue など）を使える。
// 複数のコンポーネントで使うロジックをここにまとめて再利用している。
// ※ フックはコンポーネント（またはフック）の中でしか呼べない、というルールがある。
// ============================================================

import { useAtomValue } from "jotai"
import { useLocation } from "react-router"
import { answerNavigationAtom, companiesAtom, companyAnswersAtom, companySelectionAtom, getAnswerKey, getQuestionId, questionsAtom } from "@/types/atoms.ts"
import type { CompanyScore } from "@/types/index.ts"

// 現在の URL からヘッダーに出すタイトルを決める
export const useTitle = () => {
    // useLocation: 現在の URL 情報（pathname = "/answer" など）を取得するフック
    const loc = useLocation()

    if (loc.pathname === "/" || loc.pathname.startsWith("/answer")) {
        return "評価回答サイト"
    }
    return ""
}

// 企業一覧を返すフック
// useAtomValue: atom の「値だけ」を読む（書き換えない場合はこちらを使う）
// ダイアログで決定した選択状態（companySelectionAtom）があれば、「選択」をそちらで上書きする。
// 全画面がこのフック経由で企業を読むので、ダイアログで決定するとすべての画面に反映される
export const useCompanies = () => {
    const companies = useAtomValue(companiesAtom)
    const selection = useAtomValue(companySelectionAtom)
    return companies.map(c => ({
        ...c,
        選択: selection[c.企業コード] ?? c.選択,
    }))
}

// 回答画面で「今表示すべき1問」を、分野情報と一緒に返す。
// 見つからなければ undefined を返す（呼び出し側で NotFound を表示する）
export const useQuestion = () => {
    const questions = useAtomValue(questionsAtom)
    const navigation = useAtomValue(answerNavigationAtom)

    // 表示中の分野を探す。
    // "??"（Null 合体演算子）は、左が null / undefined のときだけ右を使う。
    // → activeCategory が未設定・見つからない場合は、最初の分野を使う
    const category = questions.find(c => c.分野コード === navigation.activeCategory)
        ?? questions[0]
    if (!category) {
        return undefined // 設問データが空のとき
    }

    // その分野で表示中の設問コード。記録がなければ分野の最初の設問。
    // "?."（オプショナルチェーン）は、左が undefined ならエラーにせず undefined を返す
    const questionCode = navigation.currentQuestionByCategory[category.分野コード]
        ?? category.設問[0]?.設問コード
    if (!questionCode) {
        return undefined
    }

    // 設問コードから設問データ本体を探す
    const question = category.設問.find(q => q.設問コード === questionCode)
    if (!question) {
        return undefined
    }

    // スプレッド構文 "...category" で分野の情報（分野コード・分野名・配点・設問）をコピーし、
    // 後ろに書いた「設問」で上書きする → 設問が配列ではなく1問だけのオブジェクトになる
    //（types/index.ts の QuestionByCategory と同じ形）
    return {
        ...category,
        設問: question,
    }
}

// 選択中の企業ごとに、分野別の点数・合計・回答状況を集計して返す（確認画面で使う）
// 点数は数値の回答だけを足し、「未回答」や未入力は 0 点として扱う
export const useCompanyScores = (): CompanyScore[] => {
    const companies = useCompanies().filter(c => c.選択)
    const categories = useAtomValue(questionsAtom)
    const answers = useAtomValue(companyAnswersAtom)
    const questionCount = categories.reduce((sum, c) => sum + c.設問.length, 0)

    return companies.map(c => {
        // その企業の全設問の回答（分野ごとの配列）
        const values = categories.map(category =>
            category.設問.map(q => answers[getAnswerKey(getQuestionId(category.分野コード, q.設問コード), c.企業コード)]),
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
