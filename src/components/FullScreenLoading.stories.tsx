import type { Meta, StoryObj } from "@storybook/react";
import { FullScreenLoading } from "./FullScreenLoading";

const meta: Meta<typeof FullScreenLoading> = {
  title: "Components/FullScreenLoading",
  component: FullScreenLoading,
  args: {
    open: true,
    message: "レシピを解析しています…",
  },
};

export default meta;
type Story = StoryObj<typeof FullScreenLoading>;

export const Open: Story = {};

export const Closed: Story = {
  args: {
    open: false,
  },
};
