import { Box, Button, Container } from "@mui/material";

type BottomFixedActionProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

export function BottomFixedAction({
  label,
  onClick,
  disabled = false,
}: BottomFixedActionProps) {
  return (
    <Box
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        borderTop: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        px: 2,
        pt: 1.5,
        pb: "calc(1.5rem + env(safe-area-inset-bottom))",
        zIndex: 10,
      }}
    >
      <Container maxWidth="sm" disableGutters>
        <Button
          variant="contained"
          size="large"
          fullWidth
          disabled={disabled}
          onClick={onClick}
        >
          {label}
        </Button>
      </Container>
    </Box>
  );
}
