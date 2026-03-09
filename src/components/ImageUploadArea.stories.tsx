import type { Meta, StoryObj } from "@storybook/react";
import { Box } from "@mui/material";
import { ImageUploadArea } from "./ImageUploadArea";

const meta: Meta<typeof ImageUploadArea> = {
  title: "Components/ImageUploadArea",
  component: ImageUploadArea,
  decorators: [
    (Story) => (
      <Box sx={{ width: 360 }}>
        <Story />
      </Box>
    ),
  ],
  args: {
    previews: [],
    maxFiles: 3,
    disabled: false,
    onAddFiles: () => undefined,
    onRemoveFile: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof ImageUploadArea>;

export const Empty: Story = {};

export const SelectedOne: Story = {
  args: {
    previews: [
      {
        name: "sample1.png",
        url: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400",
      },
    ],
  },
};

export const SelectedTwo: Story = {
  args: {
    previews: [
      {
        name: "sample1.png",
        url: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400",
      },
      {
        name: "sample2.png",
        url: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400",
      },
    ],
  },
};

export const Full: Story = {
  args: {
    previews: [
      {
        name: "sample1.png",
        url: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400",
      },
      {
        name: "sample2.png",
        url: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400",
      },
      {
        name: "sample3.png",
        url: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400",
      },
    ],
  },
};
