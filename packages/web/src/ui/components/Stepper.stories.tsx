import { Stepper } from "./Stepper";
import {
  Step,
  StepIconVariants,
  StepperVariants,
  StepTrailVariants,
} from "./Stepper.types";
import { Story } from "@ladle/react";

const STEPS = [
  {
    id: 1,
    title: "One",
  },
  {
    id: 2,
    title: "Two",
  },
  {
    id: 3,
    title: "Three",
  },
  {
    id: 4,
    title: "One",
  },
];

const STEPS_ICON_VARIANTS = [
  StepIconVariants.USER,
  StepIconVariants.CHECK,
  StepIconVariants.BULLET,
];

const STEP_TRAIL_VARIANTS = [StepTrailVariants.DOTTED, StepTrailVariants.SOLID];

export const StepperStory: Story = () => {
  return (
    <div className="mb-10 flex h-full flex-col space-y-12">
      <div className="flex flex-1 flex-col space-y-10">
        {CONFIGS.map((config) => (
          <Stepper {...config} />
        ))}
      </div>
      <div className="flex h-full flex-1 space-x-16">
        {CONFIGS.map((config) => (
          <Stepper {...config} stepperVariant={StepperVariants.VERTICAL} />
        ))}
      </div>
    </div>
  );
};

type Config = Readonly<{
  key: string;
  stepperVariant?: StepperVariants;
  stepTrailVariant?: StepTrailVariants;
  addTrailMargin?: boolean;
  steps: Step[] | number;
  activeStepIndex: number;
}>;

const CONFIGS = (() => {
  const result: Config[] = [];
  for (const icon of STEPS_ICON_VARIANTS) {
    for (const steps of [4, STEPS]) {
      for (const trail of STEP_TRAIL_VARIANTS) {
        for (const addTrailMargin of [true, false]) {
          result.push({
            key: [icon, trail, addTrailMargin].join(":"),
            addTrailMargin,
            steps,
            stepTrailVariant: trail,
            activeStepIndex: 0,
          });
        }
      }
    }
  }

  return result;
})();
