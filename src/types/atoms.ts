import { atom, type Atom } from "jotai"
import { atomFamily } from "jotai-family"
import type { Company, ReviewStatus } from "@/types/index.ts"
import { getDepartments, getReviewStatus } from "@/stub/homge.ts"
import { getCompanies, getCompanyProgress, getQuestions } from "@/stub/questions.ts"


export const departmentIdsAtom = atom(() => getDepartments())

export const reviewStatusAtom = atomFamily<string, Atom<Promise<ReviewStatus>>>((id) =>
    atom(async () => {
        return getReviewStatus(id)
    }),
)

// 設問データ
export const questionsAtom = atom(() => getQuestions())

// 企業データ
const baseCompaniesAtom = atom(() => getCompanies())

export const companySelectionAtom = atom<Record<string, boolean>>({})

export const companiesAtom = atom(async (get) => {
    const companies = await get(baseCompaniesAtom)
    const selection = get(companySelectionAtom)
    return companies.map(c => ({
        ...c,
        選択: selection[c.企業コード] ?? c.選択,
    })) satisfies Company[]
})

// 回答画面のタブ。"question" = 設問ごとに入力 / "list" = 一覧で入力
export type AnswerInputMode = "question" | "list"

export const answerModeAtom = atom<AnswerInputMode>("question")

// 企業・設問ごとの評価
export const companyAnswersAtom = atom<Record<string, number | "unanswered" | null>>({})

// 企業別の回答進捗データ
export const companyProgressAtom = atom(() => getCompanyProgress())

// 設問の並び
export const questionOrderAtom = atom(async (get) => {
    const questions = await get(questionsAtom)
    return questions.flatMap(q => q.設問.map(qq => `${q.分野コード}/${qq.設問コード}`))
})


// --回答画面（フォーム管理）決まり次第使用予定--
// export const questionIndexAtom = atom(0)
