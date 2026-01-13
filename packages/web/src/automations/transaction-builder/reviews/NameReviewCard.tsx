type Props = {
  automationName: string;
};

export const NameReviewCard: React.FC<Props> = ({ automationName }) => {
  return (
    <div className="flex w-full items-center justify-between gap-1 rounded-xl border border-primary px-4 py-3 text-sm text-body">
      <p className="font-medium text-headings">Name</p>
      <div className="flex items-center justify-end gap-2">
        <div className="flex items-center gap-2">
          <p className="text-xs">{automationName}</p>
        </div>
      </div>
    </div>
  );
};
