// ============================================================
// theme.ts : MUI のテーマ（アプリ全体の色・フォント・部品の見た目）を定義する
// App.tsx の <ThemeProvider theme={theme}> に渡され、全 MUI 部品に適用される。
// ============================================================

import { createTheme } from '@mui/material/styles'
// MUI が用意しているカラーパレット。grey[700] のように数字で濃さを選ぶ（50 が薄く、900 が濃い）
import { grey, indigo } from '@mui/material/colors'


// createTheme: 渡した設定を MUI のデフォルトテーマに上書きマージしてテーマオブジェクトを作る
const theme = createTheme({
    // 文字の設定。左から順に、使える最初のフォントが使われる（Mac → Windows → 汎用 の順）
    typography: {
        fontFamily: '"Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans",Meiryo,sans-serif',
    },
    // 色の設定
    palette: {
        // 通常の文字色。sx={{ color: "text.primary" }} と書くとこの色になる
        text: {
            primary: grey[700],
        },
        // ページの背景色。CssBaseline が body に塗るので、画面の高さに関係なく全体がグレーになる
        background: {
            default: grey[100],
        },
        // メインカラー。<Button variant="contained"> などは自動でこの色になる
        primary: {
            main: indigo[800],      // 基本の色
            light: indigo[500],     // 明るめのバリエーション
            dark: indigo[900],      // 暗めのバリエーション（ホバー時などに使われる）
            contrastText: '#fff',   // primary 色の上に置く文字の色（白）
        },
    },
    // 特定の MUI 部品のデフォルトスタイルを上書きする
    components: {
        // 枠線だけのボタン（outlined）は背景を白にして、グレーの背景から浮かせる（回答画面のタブなど）
        MuiButton: {
            styleOverrides: {
                root: ({ theme }) => ({
                    variants: [
                        {
                            props: { variant: "outlined" },
                            style: {
                                backgroundColor: theme.palette.background.paper,
                            },
                        },
                    ],
                }),
            },
        },
        MuiCard: {
            styleOverrides: {
                // root = Card の一番外側の要素。全 Card の角丸を 8px にしている
                root: {
                    borderRadius: 8,
                },
            },
        },
        // チェックボックスと文字の組み合わせ。外側の余白を消し、間を 12px 空ける
        MuiFormControlLabel: {
            styleOverrides: {
                root: {
                    margin: 0,
                    columnGap: 12,
                },
            },
        },
        // チェックボックス本体の余白を消す
        MuiCheckbox: {
            styleOverrides: {
                root: {
                    padding: 0,
                },
            },
        },
    },
})

export default theme
