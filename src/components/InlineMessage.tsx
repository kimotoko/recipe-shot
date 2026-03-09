import { Alert } from "@mui/material";

type InlineMessageProps = {
  message: string | null;
  severity?: "error" | "warning" | "info" | "success";
};

export function InlineMessage({
  message,
  severity = "error",
}: InlineMessageProps) {
  if (!message) {
    return null;
  }

  return <Alert severity={severity}>{message}</Alert>;
}
