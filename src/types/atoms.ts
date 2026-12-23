// ============================================================
// atoms.ts : Jotai の atom（アトム）＝アプリ全体で共有する「状態」の置き場所
//
// Jotai の基本:
//   - atom(初期値)            … 読み書きできる状態。useAtom で [値, 更新関数] を受け取る
//   - atom((get) => ...)      … 読み取り専用の「派生」状態。関数の戻り値が値になる
//   - 関数が Promise を返す（async）と「非同期 atom」になる。
//     useAtomValue で読んだとき、まだ結果が出ていなければ React の <Suspense> が
//     fallback（ローディング表示）を出し、結果が出たら自動で再描画される。
//
// 画面からは直接 atom を読まず、なるべく hook.ts のフック経由で使う。
// ※ ここの atom はメモリ上だけの状態なので、ページを再読み込みすると初期値に戻る。
// ============================================================

import { atom, type Atom } from "jotai"
// atomFamily: 引数（ID など）ごとに別々の atom を作って覚えておく仕組み
import { atomFamily } from "jotai-family"
import type { Company, ReviewStatus } from "@/types/index.ts"
// stub = 本物の API ができるまでの仮データ。今はここからデータを取っている
import { getDepartments, getReviewStatus } from "@/stub/homge.ts"
import { getCompanies, getCompanyProgress, getQuestions } from "@/stub/questions.ts"


// ---- ホーム画面 ----

// 担当部門の ID 一覧（例: ["D001", "D002", "D003"]）。getDepartments() は Promise を返すので非同期 atom
export const departmentIdsAtom = atom(() => getDepartments())

// 部門 ID ごとの回答状況。reviewStatusAtom("D001") のように呼ぶと、その部門専用の atom が返る。
// 同じ ID で呼べば同じ atom が返るので、データ取得は1回で済む（キャッシュされる）
export const reviewStatusAtom = atomFamily<string, Atom<Promise<ReviewStatus>>>((id) =>
    atom(async () => {
        return getReviewStatus(id)
    }),
)


// ---- 回答画面 ----

// 設問データ（分野ごとの設問一覧）
export const questionsAtom = atom(() => getQuestions())

// 企業データ
// 企業の取得は3つの atom で組み立てている:
//   baseCompaniesAtom     … stub から取った元の企業一覧（このファイルの中だけで使う）
//   companySelectionAtom  … ダイアログで決定した選択状態 { 企業コード: true/false }
//   companiesAtom         … 上の2つを合わせた「今の選択状態付きの企業一覧」。画面はこれを使う
const baseCompaniesAtom = atom(() => getCompanies())

// 「評価する企業を選ぶ」ダイアログ（CompanySelectDialog）で決定すると書き換わる。
// まだ決定していない企業はキーが無いので、元データの「選択」が使われる
export const companySelectionAtom = atom<Record<string, boolean>>({})

// get(他の atom) で別の atom の値を読める。baseCompaniesAtom は非同期なので await している。
// companySelectionAtom が変わると、この atom も自動で計算し直される
export const companiesAtom = atom(async (get) => {
    const companies = await get(baseCompaniesAtom)
    const selection = get(companySelectionAtom)
    // 決定済みの選択があればそれを、なければ元データの「選択」を使う
    // （satisfies: 戻り値が Company[] の形になっているかを型チェックだけする）
    return companies.map(c => ({
        ...c,
        選択: selection[c.企業コード] ?? c.選択,
    })) satisfies Company[]
})

// 回答画面のタブ。"question" = 設問ごとに入力 / "list" = 一覧で入力
// 文字列リテラルのユニオン型なので、この2つの文字列以外は代入できない
export type AnswerInputMode = "question" | "list"

// 今どちらのタブを表示しているか（Answer.tsx の切り替えボタンで書き換える）
export const answerModeAtom = atom<AnswerInputMode>("question")

// 企業・設問ごとの評価
// キーは "分野コード/設問コード/企業コード"（例: "B1/Q1/A01"）。hook.ts の useAnswerKeys で作る
// 値は 点数(number) / "unanswered"（未回答を選んだ） / null（まだ何も選んでいない）
// 「設問ごとに入力」「一覧で入力」「確認画面」がすべてこの atom を使うので、どこで入力しても同じ値になる
export const companyAnswersAtom = atom<Record<string, number | "unanswered" | null>>({})

// 企業別の回答進捗データ（サイドバーの「企業別の合計」。今は stub の仮の点数）
export const companyProgressAtom = atom(() => getCompanyProgress())

// 設問の並び
// 全分野の設問を1列に並べた配列を作る。例: ["B1/Q1", "B1/Q2", "B2/Q3", ...]
// 「前の設問 / 次の設問」で前後を探すのと、最初に表示する設問を決めるのに使う（hook.ts）
export const questionOrderAtom = atom(async (get) => {
    const questions = await get(questionsAtom)
    // flatMap: map した結果の配列を1段平らにする
    //   [[B1/Q1, B1/Q2], [B2/Q3, ...]] → [B1/Q1, B1/Q2, B2/Q3, ...]
    return questions.flatMap(q => q.設問.map(qq => `${q.分野コード}/${qq.設問コード}`))
})


// --回答画面（フォーム管理）決まり次第使用予定--
// export const questionIndexAtom = atom(0)
