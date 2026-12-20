// ============================================================
// atoms.ts : Jotai の atom（アトム）＝アプリ全体で共有する「状態」の置き場所
//
// Jotai の基本:
//   - atom(初期値)            … 読み書きできる状態。useAtom で [値, 更新関数] を受け取る
//   - atom((get) => ...)      … 読み取り専用の「派生」状態。関数の戻り値が値になる
//   - 関数が Promise を返す（async）と「非同期 atom」になる。
//     useAtomValue で読んだとき、まだ結果が出ていなければ React の <Suspense> が
//     fallback（ローディング表示）を出し、結果が出たら自動で再描画される。
//     そのためコンポーネント側では await せずに、結果の値をそのまま使える。
// ============================================================

import { atom, type Atom } from "jotai"
// atomFamily: 引数（ID など）ごとに別々の atom を作って覚えておく仕組み
import { atomFamily } from "jotai-family"
import type { ReviewStatus } from "@/types"
// stub = 本物の API ができるまでの仮データ。今はここからデータを取っている
import { getDepartments, getReviewStatus } from "@/stub/homge"
import { getCompanies, getCompanyProgress, getQuestions } from "@/stub/questions"


// 担当部門の ID 一覧（例: ["D001", "D002", "D003"]）
// getDepartments() は Promise を返すので非同期 atom になる
export const departmentIdsAtom = atom(() => getDepartments())

// 部門 ID ごとの回答状況。reviewStatusAtom("D001") のように呼ぶと、その部門専用の atom が返る。
// 同じ ID で呼べば同じ atom が返るので、データ取得は1回で済む（キャッシュされる）。
// 型引数 <string, Atom<Promise<ReviewStatus>>> は「引数が string、戻り値が ReviewStatus を返す非同期 atom」という意味
export const reviewStatusAtom = atomFamily<string, Atom<Promise<ReviewStatus>>>((id) =>
    atom(async () => {
        return getReviewStatus(id)
    }),
)


// 設問データ
export const questionsAtom = atom(() => getQuestions())

// 企業データ
export const companiesAtom = atom(() => getCompanies())

// 回答画面の入力モード。文字列リテラルのユニオン型で、この2つの文字列以外は代入できない
//   "question" = 設問ごとに入力 / "list" = 一覧で入力
export type AnswerInputMode = "question" | "list"

// 回答画面で「今どこを表示しているか」の情報
export type AnswerNavigation = {
    mode: AnswerInputMode
    activeCategory: string | null // 表示中の分野コード（null なら未選択 → 最初の分野を表示）
    // 分野ごとに「最後に見ていた設問コード」を覚えておくオブジェクト
    // Record<K, V> は「キーが K、値が V のオブジェクト」型。例: { B1: "Q2", B2: "Q3" }
    currentQuestionByCategory: Record<string, string>
}

// 回答画面のナビゲーション状態（読み書きできる普通の atom。初期値を渡している）
export const answerNavigationAtom = atom<AnswerNavigation>({
    mode: "question",
    activeCategory: null,
    currentQuestionByCategory: {},
})

// 企業・設問ごとの評価
// キーは "分野コード/設問コード/企業コード"（例: "B1/Q1/A01"）
// 値は 点数(number) / "unanswered"（未回答ボタンを押した） / null（まだ何も選んでいない）
export const companyAnswersAtom = atom<Record<string, number | "unanswered" | null>>({})

// 企業別の回答進捗データ
export const companyProgressAtom = atom(() => getCompanyProgress())

// 設問の並び
// 全分野の設問を1列に並べた配列を作る。例: ["B1/Q1", "B1/Q2", "B2/Q3", ...]
// 「前の設問 / 次の設問」ボタンで、今の位置から前後を探すのに使う。
// get(他の atom) で別の atom の値を読める。questionsAtom が非同期なので await している。
export const questionOrderAtom = atom(async (get) => {
    const questions = await get(questionsAtom)
    // flatMap: map した結果の配列を1段平らにする
    //   [[B1/Q1, B1/Q2], [B2/Q3, ...]] → [B1/Q1, B1/Q2, B2/Q3, ...]
    return questions.flatMap(q => q.設問.map(qq => `${q.分野コード}/${qq.設問コード}`))
})


// --回答画面（フォーム管理）決まり次第使用予定--
// export const questionIndexAtom = atom(0)
