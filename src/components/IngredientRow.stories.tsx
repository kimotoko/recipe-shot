import type { Meta, StoryObj } from "@storybook/react";
import { Box, Paper } from "@mui/material";
import { IngredientRow } from "./IngredientRow";

const meta: Meta<typeof IngredientRow> = {
  title: "Components/IngredientRow",
  component: IngredientRow,
  decorators: [
    (Story) => (
      <Box sx={{ width: 360 }}>
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <Story />
        </Paper>
      </Box>
    ),
  ],
  args: {
    name: "鶏もも肉",
    amountText: "300g",
    checked: false,
    showDivider: true,
    onCheckedChange: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof IngredientRow>;

export const Unchecked: Story = {};

export const Checked: Story = {
  args: {
    checked: true,
  },
};

export const PrefixUnitAmount: Story = {
  args: {
    name: "しょうゆ",
    amountText: "大さじ2",
    showDivider: false,
  },
};
