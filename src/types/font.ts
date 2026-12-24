// ============================================================
// font.ts : 文字の見た目（見出し・本文など）を部品化したもの
// styled で作った部品は <H1>テキスト</H1> のように普通のタグとして使え、
// sx プロパティで個別にスタイルを追加することもできる。
// ============================================================

// styled: CSS をあらかじめ当てたコンポーネントを作る MUI（中身は Emotion）の関数
import { styled } from "@mui/material"
import { indigo } from "@mui/material/colors"


// styled("div")({...}) = 「このスタイルが付いた <div>」を返す
// fontWeight: 700 は太字。fontSize の数字は px 単位
export const H1 = styled("div")({
    fontWeight: 700,
    fontSize: 26,
})

export const H2 = styled("div")({
    fontWeight: 700,
    fontSize: 22,
})

export const H3 = styled("div")({
    fontWeight: 700,
    fontSize: 18,
})

export const H4 = styled("div")({
    fontWeight: 700,
    fontSize: 16,
})

// ヘッダーのサイトタイトル用（太字＋藍色）
export const Title = styled("div")({
    fontWeight: 700,
    color: indigo[600],
})


// 本文用。whiteSpace: "pre-wrap" で、文字列中の改行（\n）や連続スペースをそのまま表示する
//（設問内容の複数行テキストを改行付きで見せるため）
export const Body = styled("div")({
    fontSize: 14,
    whiteSpace: "pre-wrap",
})

// 本文と同じ大きさ・細字（Body の太さだけ 400 にしたもの）
export const Regular = styled(Body)({
    fontWeight: 400,
})

// 補足用の小さい文字（説明文・注意書き）
export const Caption = styled("div")(({ theme }) => ({
    fontSize: 12,
    color: theme.palette.text.secondary,
}))

// 補足用の小さい文字の見出し（太字）
export const CaptionTitle = styled("div")(({ theme }) => ({
    fontSize: 12,
    fontWeight: 700,
    color: theme.palette.text.secondary,
}))

// 本文と同じ大きさの太字（表の合計など）
export const Bold = styled(Body)({
    fontWeight: 700,
})

// 表の中の小さい補足（見出しの配点・分野の小計など）
export const Small = styled("div")(({ theme }) => ({
    fontSize: 11,
    fontWeight: 400,
    color: theme.palette.text.disabled,
}))
