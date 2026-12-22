// ============================================================
// router.ts : URL と表示する画面（コンポーネント）の対応表
// App.tsx の <RouterProvider router={router}> に渡される。
// ============================================================

// createBrowserRouter: ブラウザの URL（/answer など）を使うルーターを作る関数
import { createBrowserRouter } from "react-router"
import PageBase from "@/common/PageBase.tsx"
import Home from "@/Home/Home.tsx"
import Answer from "@/answer/Answer.tsx"
import Confirm from "@/confirm/Confirm.tsx"
import NotFound from "@/answer/NotFound"


const router = createBrowserRouter([
    {
        // "/" 以下のすべてのページで、まず PageBase（ヘッダー＋背景の共通レイアウト）を表示する。
        // children の画面は、PageBase の中の <Outlet /> の位置に差し込まれる（「ネストしたルート」）
        path: "/",
        Component: PageBase,
        children: [
            {
                // index: true = 親と同じパス、つまり "/" ちょうどのときに表示する画面
                index: true,
                Component: Home,
            },
            {
                // "/answer" のときに表示する画面（親の "/" に "answer" がつながる）
                path: "answer",
                Component: Answer,
            },
            {
                // "/answer/confirm" のときに表示する入力内容の確認画面
                path: "answer/confirm",
                Component: Confirm,
            },
            {
                // "*" = 上のどれにも当てはまらない URL。404 ページを表示する
                path: "*",
                Component: NotFound,
            },
        ],
    },
])

export default router
