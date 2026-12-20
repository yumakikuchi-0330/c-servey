// ============================================================
// main.tsx : アプリの「入口」になるファイル
// index.html の <script type="module" src="/src/main.tsx"> から最初に読み込まれる。
// ============================================================

// StrictMode: 開発中だけ有効になる「チェックモード」。
//   コンポーネントをわざと2回レンダリングするなどして、副作用のバグを見つけやすくする。
//   本番ビルドでは何もしないので、性能には影響しない。
import { StrictMode } from 'react'
// createRoot: React を HTML の要素に「取り付ける」ための関数（React 18 以降の書き方）
import { createRoot } from 'react-dom/client'
// "@/..." は vite.config.ts / tsconfig.app.json で設定した別名（エイリアス）で、"src/..." と同じ意味
import App from '@/App.tsx'

// index.html にある <div id="root"></div> を取得し、その中に React アプリを描画する。
// 末尾の "!" は TypeScript の「非 null アサーション」。
//   getElementById は見つからないと null を返す型なので、「絶対にある」と TypeScript に伝えている。
createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
)
