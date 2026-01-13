import { Button } from "./Button";
import { FeedbackModal } from "./FeedbackModal";
import { FeedbackModalTypes } from "./FeedbackModal.types";
import { Story } from "@ladle/react";
import { useState } from "react";

export const FeedbackModalStory: Story = () => {
  const [variant, setVariant] = useState<FeedbackModalTypes>("success");
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <div className="flex items-center gap-2">
        <div>
          <p className="text-sm text-muted">Variant</p>
          <select
            value={variant}
            onChange={(e) => {
              setVariant(e.target.value as FeedbackModalTypes);
            }}
          >
            <option value="success">Success</option>
            <option value="error">Error</option>
            <option value="info">Information</option>
          </select>
        </div>
        <Button
          variant="outlined"
          type="button"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
        >
          Open Modal
        </Button>
      </div>
      <FeedbackModal
        onClose={() => setIsOpen(false)}
        isOpen={isOpen}
        variant={variant}
        title="Transaction Added to a Queue"
        description="Your transaction has been added to a queue and will be processed shortly."
        secondaryButton={{
          label: "Close",
          onClick: () => setIsOpen(false),
        }}
        primaryButton={{
          label: "View Queue",
          onClick: () => setIsOpen(false),
        }}
      />
    </div>
  );
};
