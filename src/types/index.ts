// ============================================================
// types/index.ts : アプリ全体で使う型（データの形）の定義
// API と共有する型やドメインの型はここに集約する。
// ============================================================

// ホーム画面: 部門ごとの回答状況（stub/homge.ts が返す）
export type ReviewStatus = {
    wait: number         // 仮データを返すまでの待ち時間（ミリ秒）
    name: string         // 部門名
    targetCount: number  // 評価対象の企業数
    deadline: string     // 回答期限
    isSubmitted: boolean // 提出済みかどうか
    entered: number      // 入力済みの項目数
    total: number        // 全項目数
    updateAt: string     // 最終更新日時
}

// 企業
export type Company = {
    企業コード: string
    会社名: string
    選択: boolean // 評価対象として選んでいるかどうか（「評価する企業を選ぶ」ダイアログで変更できる）
}

// 設問1問分
export type Question = {
    設問コード: string
    設問見出?: string     // 見出し（ない設問もあるので ? で任意にしている）
    設問内容: string
    配点: number          // この設問の満点
    コメントあり: boolean // コメント欄を表示するかどうか
}

// 分野と、その分野の設問一覧（stub/questions.ts が返す形）
export type QuestionsByCategory = {
    分野コード: string
    分野名: string
    配点: number,
    設問: Question[]
}

// 分野と、その中の設問1問（hook.ts の useQuestion が返す形）
export type QuestionByCategory = {
    分野コード: string
    分野名: string
    配点: number,
    設問: Question
}

// 回答画面の location.state の形（QuestionPrevNext のリンクが渡す）。
// 直接 /answer を開いたときなど、state が無い場合は null
export type AnswerLocationState = {
    questionId: string // 表示する設問 ID（例: "B1/Q1"）
} | null

// 回答1件（API の回答データ1件分。1社 × 1設問）
// 点数は数値で持つ。「未回答」を選んだときも点数は 0 で、未回答フラグで 0点と区別する
export type Answer = {
    分野コード: string
    設問コード: string
    企業コード: string
    点数: number | null // まだ何も入力していなければ null
    未回答: boolean     // 「未回答」を選んだかどうか（true のとき点数は 0）
}

// 回答画面の API レスポンス（部門1つ分の企業・設問・回答をまとめて返す想定）
export type DepartmentAnswer = {
    部門コード: string
    企業: Company[]
    分野: QuestionsByCategory[]
    回答: Answer[]
}

// 確認画面の1行分（1社分の集計結果）
export type CompanyScore = {
    企業コード: string
    会社名: string
    分野別点数: number[] // questions の分野の並び順と同じ順番
    合計: number
    回答済み: number     // 点数または「未回答」を選んだ設問の数
    設問数: number
    未入力: number       // まだ何も選んでいない設問の数（＝エラー）
}
