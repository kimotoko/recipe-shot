import type { Meta, StoryObj } from "@storybook/react";
import { Box } from "@mui/material";
import { InlineMessage } from "./InlineMessage";

const meta: Meta<typeof InlineMessage> = {
  title: "Components/ErrorMessage",
  component: InlineMessage,
  decorators: [
    (Story) => (
      <Box sx={{ width: 360 }}>
        <Story />
      </Box>
    ),
  ],
  args: {
    message: "解析に失敗しました。時間をおいて再度お試しください。",
    severity: "error",
  },
};

export default meta;
type Story = StoryObj<typeof InlineMessage>;

export const Error: Story = {};

export const Warning: Story = {
  args: {
    severity: "warning",
    message: "元の人数が未設定です。人数を選んでください。",
  },
};

export const Info: Story = {
  args: {
    severity: "info",
    message: "画像を選択してから解析してください。",
  },
};
