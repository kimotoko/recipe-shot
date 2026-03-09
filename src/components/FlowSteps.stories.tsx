import type { Meta, StoryObj } from "@storybook/react";
import { FlowSteps } from "./FlowSteps";

const meta: Meta<typeof FlowSteps> = {
  title: "Flow/FlowSteps",
  component: FlowSteps,
  args: {
    activeStep: 0,
  },
  argTypes: {
    activeStep: {
      control: { type: "radio" },
      options: [0, 1, 2],
    },
  },
};

export default meta;
type Story = StoryObj<typeof FlowSteps>;

export const ImageSelect: Story = {
  args: {
    activeStep: 0,
  },
};

export const Confirm: Story = {
  args: {
    activeStep: 1,
  },
};

export const Shopping: Story = {
  args: {
    activeStep: 2,
  },
};
