// ============================================================
// App.tsx : アプリ全体を包む一番外側のコンポーネント
// 「テーマ（色・フォント）」と「ルーティング（URL → 画面の切り替え）」をここで設定している。
// ============================================================

// RouterProvider: react-router のルーター設定を受け取り、URL に応じた画面を表示する部品
import { RouterProvider } from "react-router"
// CssBaseline: ブラウザごとの CSS の差（余白など）をリセットして見た目を揃える MUI の部品
// ThemeProvider: 子孫のすべての MUI コンポーネントに共通テーマを配る部品
import { CssBaseline, ThemeProvider } from "@mui/material"
import theme from "@/types/theme.ts"   // 色・フォントの設定（types/theme.ts）
import router from "@/types/router.ts" // URL と画面の対応表（types/router.ts）


// アロー関数で書いた関数コンポーネント。JSX を return すると画面に表示される。
const App = () => {
    return (
        // ThemeProvider の内側では、MUI 部品が theme の色やフォントを自動で使う
        <ThemeProvider
            theme={theme}
        >
            <CssBaseline />
            {/* 現在の URL に合ったコンポーネントをここに表示する */}
            <RouterProvider
                router={router}
            />
        </ThemeProvider>
    )
}

// default export: import するときに好きな名前で受け取れる（main.tsx で `import App from ...`）
export default App
