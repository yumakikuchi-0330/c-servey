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
// ============================================================

import { atom, type Atom } from "jotai"
// atomWithDefault: 初期値を別の atom から計算し、あとから普通の値で上書きできる atom
import { atomWithDefault } from "jotai/utils"
// atomFamily: 引数（ID など）ごとに別々の atom を作って覚えておく仕組み
import { atomFamily } from "jotai-family"
import type { Answer, Company, DepartmentAnswer, ReviewStatus } from "@/types/index.ts"
// stub = 本物の API ができるまでの仮データ。今はここからデータを取っている
import { getDepartments, getReviewStatus } from "@/stub/homge.ts"
import { getDepartmentAnswer, saveAnswer } from "@/stub/questions.ts"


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
// 回答画面のデータは部門ごとに取得するので、atomFamily で部門 ID ごとに atom を分けている。
// 部門 ID は URL（/answer/:departmentId）から取り、hook.ts の useDepartmentId で読む。

// 部門の回答データ（API レスポンス: 企業・設問・回答）
export const departmentAnswerAtom = atomFamily<string, Atom<Promise<DepartmentAnswer>>>((id) =>
    atom(() => getDepartmentAnswer(id)),
)

// 設問データ（分野ごとの設問一覧）
export const questionsAtom = atomFamily((id: string) =>
    atom(async (get) => (await get(departmentAnswerAtom(id))).分野),
)

// 設問の並び
// 全分野の設問を1列に並べた配列を作る。例: ["B1/Q1", "B1/Q2", "B2/Q3", ...]
// 「前の設問 / 次の設問」で前後を探すのと、最初に表示する設問を決めるのに使う（hook.ts）
export const questionOrderAtom = atomFamily((id: string) =>
    atom(async (get) => {
        const questions = await get(questionsAtom(id))
        // flatMap: map した結果の配列を1段平らにする
        //   [[B1/Q1, B1/Q2], [B2/Q3, ...]] → [B1/Q1, B1/Q2, B2/Q3, ...]
        return questions.flatMap(q => q.設問.map(qq => `${q.分野コード}/${qq.設問コード}`))
    }),
)

// 「評価する企業を選ぶ」ダイアログ（CompanySelectionBar 内）で決定した選択状態 { 企業コード: true/false }。
// まだ決定していない企業はキーが無いので、API の企業データの「選択」が使われる
export const companySelectionAtom = atom<Record<string, boolean>>({})

// 企業選択ダイアログを開いているかどうか
export const companySelectDialogOpenAtom = atom(false)

// 企業一覧（API の企業データに、ダイアログで決定した選択状態を反映したもの）。
// 企業データは別に保持せず、部門の回答データから毎回作る
export const companiesAtom = atomFamily((id: string) =>
    atom(async (get) => {
        const { 企業 } = await get(departmentAnswerAtom(id))
        const selection = get(companySelectionAtom)
        // 決定済みの選択があればそれを、なければ元データの「選択」を使う
        // （satisfies: 戻り値が Company[] の形になっているかを型チェックだけする）
        return 企業.map(c => ({
            ...c,
            選択: selection[c.企業コード] ?? c.選択,
        })) satisfies Company[]
    }),
)

// 回答画面のタブ。"question" = 設問ごとに入力 / "list" = 一覧で入力
// 文字列リテラルのユニオン型なので、この2つの文字列以外は代入できない
export type AnswerInputMode = "question" | "list"

// 今どちらのタブを表示しているか（Answer.tsx の切り替えボタンで書き換える）
export const answerModeAtom = atom<AnswerInputMode>("question")

// 回答のキー: ("B1", "Q1", "A01") → "B1/Q1/A01"。answersAtom のキーに使う
export const toAnswerKey = (a: Pick<Answer, "分野コード" | "設問コード" | "企業コード">) =>
    `${a.分野コード}/${a.設問コード}/${a.企業コード}`

// 企業・設問ごとの回答（キーは toAnswerKey で作る "B1/Q1/A01"）。
// 最初は API の回答データから作り、保存に成功した回答で上書きしていく。
// 「設問ごとに入力」「一覧で入力」「確認画面」がすべてこの atom を使うので、どこで入力しても同じ値になる
export const answersAtom = atomFamily((id: string) =>
    atomWithDefault<Promise<Record<string, Answer>> | Record<string, Answer>>(async (get) => {
        const { 回答 } = await get(departmentAnswerAtom(id))
        return Object.fromEntries(回答.map(a => [toAnswerKey(a), a]))
    }),
)

// 回答1件を保存する書き込み専用 atom。API の保存が終わってから answersAtom を更新する。
// （保存中の表示は hook.ts の useAnswer が useOptimistic で先に切り替える）
// 保存後に改めて今の回答を読むので、別のマスを続けて保存しても上書きし合わない
export const saveAnswerAtom = atom(null, async (get, set, departmentId: string, answer: Answer) => {
    const saved = await saveAnswer(departmentId, answer)
    const current = await get(answersAtom(departmentId))
    set(answersAtom(departmentId), { ...current, [toAnswerKey(saved)]: saved })
})
