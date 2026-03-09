import { Backdrop, CircularProgress, Typography } from "@mui/material";

type FullScreenLoadingProps = {
  open: boolean;
  message: string;
};

export function FullScreenLoading({ open, message }: FullScreenLoadingProps) {
  return (
    <Backdrop
      open={open}
      sx={{
        color: "#fff",
        zIndex: (theme) => theme.zIndex.modal + 1,
        flexDirection: "column",
        gap: 2,
      }}
    >
      <CircularProgress color="inherit" />
      <Typography variant="body1">{message}</Typography>
    </Backdrop>
  );
}
