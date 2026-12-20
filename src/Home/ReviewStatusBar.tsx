// ============================================================
// ReviewStatusBar.tsx : 入力の進み具合を表す横棒（プログレスバー）
// グレーの棒の上に、割合の長さだけ藍色の棒を重ねて表現している。
// ============================================================

import { Box } from "@mui/material"
import { grey, indigo } from "@mui/material/colors"


type Props = {
    enterd: number // 入力済みの数（※ "entered" のつづり違い。動作には影響しない）
    total: number  // 全体の数
}

const ReviewStatusBar = ({ enterd, total }: Props) => {
    return (
        // position: "relative" の親を基準に、子の absolute 要素の位置が決まる
        <Box
            sx={{ position: "relative" }}
        >
            {/* 背景のグレーの棒（幅いっぱい） */}
            <Box
                sx={{
                    width: "100%",
                    height: 8,
                    bgcolor: grey[200],
                }}
            />
            {/* 進捗の藍色の棒。absolute で背景の棒の左上にぴったり重ねる。
                幅は 入力済み ÷ 全体 × 100 の %（例: 180 / 286 → 約 63%） */}
            <Box
                sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: `${(enterd / total) * 100}%`,
                    height: 8,
                    bgcolor: indigo[700],
                }}
            />
        </Box>
    )
}

export default ReviewStatusBar
