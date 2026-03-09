import type { Meta, StoryObj } from "@storybook/react";
import { Box, Typography } from "@mui/material";
import { BottomFixedAction } from "./BottomFixedAction";

const meta: Meta<typeof BottomFixedAction> = {
  title: "Components/BottomActionBar",
  component: BottomFixedAction,
  decorators: [
    (Story) => (
      <Box sx={{ width: 375, minHeight: 300, p: 2 }}>
        <Typography variant="body2" color="text.secondary">
          スクロール中でも主要アクションを固定表示
        </Typography>
        <Box sx={{ height: 160 }} />
        <Story />
      </Box>
    ),
  ],
  args: {
    label: "買い物リストへ進む",
    onClick: () => undefined,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof BottomFixedAction>;

export const Enabled: Story = {};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};
