import { PlusIcon } from "../assets/index.ts";
import { Item } from "./Breadcrumbs.types.ts";
import { Button } from "./Button.tsx";
import { Header } from "./Header";
import { Story } from "@ladle/react";
import React, { ReactNode } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

type Config = Readonly<{
  key: string;
  title?: string;
  breadcrumbs?: Item[];
  actions?: ReactNode[];
}>;

const CONFIG: Config[] = [
  {
    key: "1",
    title: "Notifications",
  },
  {
    key: "2",
    title: "Address Book",
    actions: [
      <Button size="sm" className="h-9" variant="outlined">
        Cancel
      </Button>,
      <Button size="sm" LeftIcon={<PlusIcon />}>
        Add Address Group
      </Button>,
    ],
  },
  {
    key: "3",
    title: "Builder",
    actions: [<Button size="sm">New Build</Button>],
  },
  {
    key: "4",
    breadcrumbs: [
      {
        title: "Account",
        link: "/",
      },
      {
        title: "Page Name",
        link: "/",
      },
    ],
  },
  {
    key: "5",
    breadcrumbs: [
      {
        title: "Account",
        link: "/",
      },
      {
        title: "Account Details",
        link: "/",
      },
      {
        title: "New Policy",
        link: "/",
      },
    ],
    actions: [
      <Button size="sm" className="h-9" variant="outlined">
        Cancel
      </Button>,
      <Button size="sm" LeftIcon={<PlusIcon className="h-4 w-4" />}>
        Review Transaction
      </Button>,
    ],
  },
];

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <div className="flex flex-col space-y-5">
        {CONFIG?.map((config) => <Header {...config} />)}
      </div>
    ),
  },
]);

export const HeaderStory: Story = () => {
  return <RouterProvider router={router} />;
};
