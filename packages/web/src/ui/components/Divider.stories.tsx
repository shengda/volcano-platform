import { Divider } from "./Divider";
import { Story } from "@ladle/react";

export const DividerStory: Story = () => {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div>
        <Divider />
      </div>
      <div className="h-20">
        <Divider variant="vertical" />
      </div>
    </div>
  );
};
