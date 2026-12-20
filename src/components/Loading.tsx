// ============================================================
// Loading.tsx : 画面全体を暗く覆って、中央にくるくるを出すローディング表示
// PageBase.tsx の Suspense の fallback として使われる（ページ単位の読み込み中）。
// ============================================================

import { Box, Backdrop, CircularProgress } from '@mui/material'


// return を省略したアロー関数。( ) の中の JSX がそのまま戻り値になる
const Loading = () => (
    <Box>
        {/* Backdrop: 画面全体を半透明の黒で覆う部品。open で表示状態にする */}
        <Backdrop
            open
            sx={{
                color: '#fff', // 中のくるくるの色（下の color="inherit" で引き継ぐ）
                // 重なり順。テーマの drawer の値より大きくして、他の要素より手前に出す
                zIndex: (theme) => theme.zIndex.drawer + 101,
            }}
        >
            {/* 回転するローディングアイコン。color="inherit" で親の color（白）を使う */}
            <CircularProgress
                color="inherit"
            />
        </Backdrop>
    </Box>
)

export default Loading
