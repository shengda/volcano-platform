import { useRouteError } from "react-router-dom";

export const FountainError = () => {
  const error = useRouteError();
  console.error(error);
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-2">
      <h1 className="font-semibold">Oops! Something went wrong</h1>
      <p className="text-sm font-medium">
        Please try refreshing or contacting support@fountainplatform.com
      </p>
    </div>
  );
};
