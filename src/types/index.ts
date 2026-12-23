export type ReviewStatus = {
    wait: number
    name: string
    targetCount: number
    deadline: string
    isSubmitted: boolean
    entered: number
    total: number
    updateAt: string
}

export type Company = {
    企業コード: string
    会社名: string
    選択: boolean
}

export type Question = {
    設問コード: string
    設問見出?: string
    設問内容: string
    配点: number
    コメントあり: boolean
}

export type QuestionsByCategory = {
    分野コード: string
    分野名: string
    配点: number,
    設問: Question[]
}

export type QuestionByCategory = {
    分野コード: string
    分野名: string
    配点: number,
    設問: Question
}
export type CompanyProgress = {
    企業コード: string
    会社名: string
    点数: number
}

export type AnswerLocationState = {
    questionId: string
} | null

export type AnswerValue = number | "unanswered" | null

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
