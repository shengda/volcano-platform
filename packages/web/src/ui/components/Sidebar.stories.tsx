import { Sidebar } from "./Sidebar.tsx";
import { Story } from "@ladle/react";
import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Sidebar />,
  },
]);

export const SidebarStory: Story = () => {
  return (
    <div className="h-full w-full bg-gray-100">
      <RouterProvider router={router} />
    </div>
  );
};
