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
        MuiCard: {
            styleOverrides: {
                // root = Card の一番外側の要素。全 Card の角丸を 8px にしている
                root: {
                    borderRadius: 8,
                },
            },
        },
    },
})

export default theme
