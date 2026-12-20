// ============================================================
// Home.tsx : トップページ（"/"）
// 担当部門ごとの回答状況カードを並べ、その下に注意書きを表示する。
// ============================================================

import { Card, CardContent, Stack } from "@mui/material"
import { useAtomValue } from "jotai"
import { departmentIdsAtom } from "@/types/atoms.ts"
import ReviewStatus from "./ReviewStatus.tsx" // "./" は同じフォルダ内のファイル
import { Body, H1, H3 } from "@/types/font.ts"


export default function Home() {
    // 部門 ID の配列（例: ["D001", "D002", "D003"]）。
    // 非同期 atom なので、取得が終わるまでは PageBase の Suspense がローディングを表示する
    const departments = useAtomValue(departmentIdsAtom)

    return (
        <Stack
            sx={{
                width: 1248,
                rowGap: 3, // 子要素どうしの縦の間隔（3 × 8px = 24px）
            }}
        >
            <H1>
                2027年度　スコアシートのご回答
            </H1>
            <Body>
                ご担当の部門は次のとおりです。部門ごとに回答し、提出してください。回答期限までは、提出後も修正して再提出できます。
            </Body>
            {/* direction="row" で横並び。flexWrap: "wrap" で入りきらない分は次の行に折り返す */}
            <Stack
                direction="row"
                sx={{
                    flexWrap: "wrap",
                    gap: 3,
                }}
            >
                {/* 配列.map で部門ごとにカードを作る。
                    リストで要素を作るときは、React が要素を区別できるように一意な key が必要 */}
                {departments.map(d => (
                    <ReviewStatus
                        key={d}
                        departmentId={d}
                    />
                ))}
            </Stack>
            <Card>
                <CardContent>
                    <Stack
                        sx={{ rowGap: 1 }}
                    >
                        <H3>ご回答にあたって</H3>
                        <Body>
                            記入資格のある企業（直近1年間に4回以上の取材機会があった企業など）についてのみ評価してください。評価しない企業は空欄のまま提出できます。
                        </Body>
                        <Body>
                            入力内容は自動で下書き保存されます。お問い合わせは平日日中、dlkfjalkdjf@example.comまでお寄せください。
                        </Body>
                    </Stack>
                </CardContent>
            </Card>
        </Stack>
    )
}
