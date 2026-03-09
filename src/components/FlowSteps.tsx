import { Box, Paper, Stack, Typography } from "@mui/material";

const STEP_LABELS = ["画像選択", "内容確認", "買い物リスト"];

type FlowStepsProps = {
  activeStep: 0 | 1 | 2;
};

export function FlowSteps({ activeStep }: FlowStepsProps) {
  return (
    <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, bgcolor: "#f7f7f7" }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        {STEP_LABELS.map((label, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;

          return (
            <Stack
              key={label}
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ flex: 1, minWidth: 0 }}
            >
              <Box
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#fff",
                  bgcolor: isActive || isCompleted ? "secondary.main" : "#b9b9b9",
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </Box>
              <Typography
                variant="caption"
                sx={{
                  color: isActive ? "text.primary" : "text.secondary",
                  fontWeight: isActive ? 700 : 500,
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </Typography>
              {index < STEP_LABELS.length - 1 ? (
                <Box sx={{ flex: 1, height: 1, bgcolor: "#dcdcdc" }} />
              ) : null}
            </Stack>
          );
        })}
      </Stack>
    </Paper>
  );
}
