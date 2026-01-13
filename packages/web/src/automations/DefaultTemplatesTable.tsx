import { useNavigateOrg } from "../organization";
import { Card } from "../ui";

export const DefaultTemplatesTable = () => {
  const navigate = useNavigateOrg();

  const templates = [
    {
      name: "Twap/DCA",
      navUrl: "/twapdca",
      description:
        "Automate asset buys or sells at timed intervals for optimized market entry and exit",
    },
  ];

  return (
    <Card className="flex flex-col items-center p-3">
      <p className="font-bold">Default Templates</p>
      <div className="flex w-full flex-row items-center justify-center gap-2 px-6 py-2">
        {templates.map((template) => (
          <div
            key={template.name}
            className="cursor-pointer rounded-md border"
            onClick={() => navigate(template.navUrl)}
          >
            <div className="flex w-[200px] flex-col gap-1 p-2">
              <p className="font-bold">{template.name}</p>
              <p className="text-sm text-muted">{template.description}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
