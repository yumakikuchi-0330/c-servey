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
                // S-04 アンケート回答画面。":departmentId" は URL の可変部分（例: /answer/D002）で、
                // 画面側は hook.ts の useDepartmentId で読み取る。ホーム画面の「入力中」の部門から移動する
                path: "answer/:departmentId",
                Component: Answer,
            },
            {
                // 入力内容の確認画面（例: /answer/D002/confirm）
                path: "answer/:departmentId/confirm",
                Component: Confirm,
            },
            // S-08 閲覧・編集画面（/view/:departmentId）は未実装。
            // ホーム画面の「提出済み」の部門から移動するが、今は下の "*" で 404 が表示される
            {
                // "*" = 上のどれにも当てはまらない URL。404 ページを表示する
                path: "*",
                Component: NotFound,
            },
        ],
    },
])

export default router
