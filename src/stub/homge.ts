// ============================================================
// stub/homge.ts : ホーム画面用の「仮データ（スタブ）」
// 本物の API（サーバー）がまだないので、API の代わりにデータを返す。
// sleep で待ち時間を入れて、通信しているような動き（ローディング表示）を再現している。
// ============================================================

import type { ReviewStatus } from "@/types"


// 指定したミリ秒だけ待つ Promise を作る関数。await sleep(300) で 0.3 秒待つ
const sleep = (m: number) => new Promise(r => setTimeout(r, m))

// 担当部門の ID 一覧（D004 はコメントアウトで一時的に外している）
const departments = [
    "D001",
    "D002",
    "D003",
    // "D004",
]

// async 関数は必ず Promise を返す。0.3 秒待ってから部門一覧を返す
export const getDepartments = async () => {
    await sleep(300)
    return departments
}

// 部門 ID → 回答状況 の対応表。
// { [d: string]: ReviewStatus } は「どんな文字列キーでも、値は ReviewStatus」という型
// （Record<string, ReviewStatus> と同じ意味）
// 部門ごとに wait を変えて、カードがバラバラのタイミングで表示されるようにしている
const status: { [d: string]: ReviewStatus } = {
    D001: {
        wait: 1000,
        name: "銀行",
        targetCount: 10,
        deadline: '2027-07-02 17:00',
        isSubmitted: true,
        entered: 102,
        total: 114,
        updateAt: '2027-06-28 15:20',
    },
    D002: {
        wait: 400,
        name: "広告・メディア・エンタテインメント",
        targetCount: 20,
        deadline: '2027-07-02 17:00',
        isSubmitted: false,
        entered: 180,
        total: 286,
        updateAt: '2027-06-30 14:32',
    },
    D003: {
        wait: 700,
        name: "サンプル業種A",
        targetCount: 30,
        deadline: '2027-07-02 17:00',
        isSubmitted: true,
        entered: 64,
        total: 80,
        updateAt: '2027-06-25 10:05',
    },
    D004: {
        wait: 1100,
        name: "サンプル業種B",
        targetCount: 30,
        deadline: '2027-07-02 17:00',
        isSubmitted: true,
        entered: 102,
        total: 114,
        updateAt: '2027-06-28 15:20',
    },
}

// 部門 ID を受け取り、その部門の wait ミリ秒だけ待ってから回答状況を返す
export const getReviewStatus = async (id: string) => {
    await sleep(status[id].wait)
    return status[id]
}
