import { Button, LinearProgress, Stack } from "@mui/material"
import { useAtomValue } from "jotai"
import { useNavigate } from "react-router"
import { Body, H4 } from "@/types/font.ts"
import { companyProgressAtom } from "@/types/atoms.ts"
import Block from "@/components/Block.tsx"

const CompanyProgressList = () => {
    const companies = useAtomValue(companyProgressAtom)
    return (
        <Stack
            sx={{ gap: 2 }}
        >
            <H4>企業別の合計（100点満点）</H4>
            {companies.map(c => (
                <Stack
                    key={c.企業コード}
                    sx={{ gap: 0.5 }}
                >
                    <Stack
                        direction="row"
                        sx={{ justifyContent: "space-between" }}
                    >
                        <Body>{c.会社名}</Body>
                        <H4>{c.点数}</H4>
                    </Stack>
                    <LinearProgress
                        variant="determinate"
                        value={c.点数}
                        sx={{
                            height: 4,
                            borderRadius: 999,
                            backgroundColor: theme => theme.palette.grey[200],
                            "& .MuiLinearProgress-bar": {
                                backgroundColor: theme => theme.palette.primary.main,
                            },
                        }}
                    />
                </Stack>
            ))}
        </Stack>
    )
}

export default function ProgressSidebar() {
    const navigate = useNavigate()
    return (
        <Stack
            sx={{
                width: 320,
                gap: 1.5,
            }}
        >
            <Block
                sx={{
                    width: "100%",
                    minHeight: 400,
                    borderRadius: 2,
                }}
            >
                <CompanyProgressList />
            </Block>
            <Block
                sx={{
                    width: "100%",
                    minHeight: 100,
                    borderRadius: 2,
                }}
            >
                <Body
                    sx={{
                        color: "text.primary",
                    }}
                >
                    入力内容は自動で下書き保存されます。回答期限までは、提出後も修正して再提出できます。
                </Body>
            </Block>
            {/* 押すと確認画面へ移動する */}
            <Button
                fullWidth
                variant="contained"
                onClick={() => navigate("/answer/confirm")}
                sx={{
                    py: 1.25,
                    fontWeight: 700,
                }}
            >
                入力内容を確認する
            </Button>
        </Stack>
    )
}
