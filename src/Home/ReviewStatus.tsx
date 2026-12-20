// ============================================================
// ReviewStatus.tsx : 部門1つ分のカードの「外枠」
// 中身（ReviewStatusDetail）を Block（カード＋Suspense）で包んでいる。
// こう分けることで、データ取得中はカードの枠だけ先に表示され、中にくるくるが出る。
// ============================================================

import ReviewStatusDetail from "./ReviewStatusDetail.tsx"
import Block from "@/components/Block.tsx"


type Props = {
    departmentId: string
}

export default function ReviewStatus({ departmentId }: Props) {

    return (
        <Block
            sx={{ width: 400, height: 350 }}
        >
            {/* データを読み込むのはこの中のコンポーネント。
                読み込み中は Block の中の Suspense が Progress を表示する */}
            <ReviewStatusDetail
                departmentId={departmentId}
            />
        </Block>
    )
}
