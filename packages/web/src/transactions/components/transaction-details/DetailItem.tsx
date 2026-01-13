export const DetailItem = ({
  value,
  keyVal,
}: {
  value: React.ReactNode | undefined;
  keyVal: React.ReactNode;
}) => {
  if (!value) return null;
  return (
    <div className="flex w-full justify-between text-sm font-medium text-body">
      <p>{keyVal}</p>
      {value}
    </div>
  );
};
