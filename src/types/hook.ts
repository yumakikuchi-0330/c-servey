import { useAtomValue } from "jotai"
import { useLocation } from "react-router"
import { companiesAtom, companyAnswersAtom, questionsAtom, questionOrderAtom } from "@/types/atoms.ts"
import type { AnswerLocationState, CompanyScore } from "@/types/index.ts"

export const useTitle = () => {
    const loc = useLocation()

    if (loc.pathname === "/" || loc.pathname.startsWith("/answer")) {
        return "評価回答サイト"
    }
    return ""
}

export const useCompanies = () => useAtomValue(companiesAtom)

export const useAnswerKeys = () => {
    const getQuestionId = (categoryCode: string, questionCode: string) =>
        `${categoryCode}/${questionCode}`

    const getAnswerKey = (categoryCode: string, questionCode: string, companyCode: string) =>
        `${getQuestionId(categoryCode, questionCode)}/${companyCode}`

    return {
        getQuestionId,
        getAnswerKey,
    }
}

// 表示中の設問ID
export const useQuestionId = () => {
    const order = useAtomValue(questionOrderAtom)
    const state = useLocation().state as AnswerLocationState
    return state?.questionId ?? order[0]
}
// 前後の設問ID
export const useQuestionNavigation = () => {
    const order = useAtomValue(questionOrderAtom)
    const index = order.indexOf(useQuestionId())
    return {
        prevId: order[index - 1],
        nextId: order[index + 1],
    }
}
// 表示中の設問
export const useQuestion = () => {
    const categories = useAtomValue(questionsAtom)
    const [categoryCode, questionCode] = useQuestionId().split("/")
    const category = categories.find(c => c.分野コード === categoryCode)
    if (!category) {
        throw new Error(`分野が見つかりません: ${categoryCode}`)
    }
    const question = category.設問.find(q => q.設問コード === questionCode)
    if (!question) {
        throw new Error(`設問が見つかりません: ${categoryCode}/${questionCode}`)
    }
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
