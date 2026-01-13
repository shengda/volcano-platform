import { Breadcrumbs } from "./Breadcrumbs.tsx";
import { Story } from "@ladle/react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

const items = [
  {
    title: "Item 1",
    link: "/",
  },
  {
    title: "Item 2",
    link: "/",
  },
  {
    title: "Item 3",
    link: "/",
  },
  {
    title: "Item 4",
    link: "/",
  },
  {
    title: "Item 5",
    link: "/",
  },
];

const router = createBrowserRouter([
  {
    path: "/",
    element: <Breadcrumbs items={items} />,
  },
]);

export const BreadcrumbStory: Story = () => {
  return <RouterProvider router={router} />;
};
