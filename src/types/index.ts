// ============================================================
// types/index.ts : アプリで使うデータの「型（形）」をまとめたファイル
// フォルダ名だけで import できる（`import type { Company } from "@/types"` は
// 自動的にこの index.ts を指す）。
// type は実行時には消え、TypeScript のチェックのためだけに使われる。
// ============================================================

// ホーム画面の部門カード1枚分のデータ
export type ReviewStatus = {
    wait: number         // スタブ（仮データ）用：返すまでに待つミリ秒。本物の API になったら不要
    name: string         // 部門名
    targetCount: number  // 評価対象の企業数
    deadline: string     // 回答期限（日時の文字列）
    isSubmitted: boolean // 提出済みかどうか
    entered: number      // 入力済みの項目数
    total: number        // 全項目数
    updateAt: string     // 最終更新日時
}

// 企業1社分のデータ（プロパティ名に日本語を使っている）
export type Company = {
    企業コード: string
    会社名: string
    選択: boolean // 評価対象として選んでいるかどうか
}

// 設問1つ分のデータ
export type Question = {
    設問コード: string
    設問見出?: string // "?" はオプショナル（あってもなくてもよい）。型は string | undefined になる
    設問内容: string
    配点: number        // 満点。0〜配点 の点数を選べる
    コメントあり: boolean // コメント入力欄を出すかどうか
}

// 分野（カテゴリ）ごとにまとめた設問データ。設問は「配列」
export type QuestionsByCategory = {
    分野コード: string
    分野名: string
    配点: number,
    設問: Question[]
}

// 上と似ているが、設問が「1つだけ」の版。
// 現在表示中の1問を表すのに使う想定（hook.ts の useQuestion が返す形と同じ）
export type QuestionByCategory = {
    分野コード: string
    分野名: string
    配点: number,
    設問: Question
}

// 回答画面の右サイドバーに出す「企業別の合計点」
export type CompanyProgress = {
    企業コード: string
    会社名: string
    点数: number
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
