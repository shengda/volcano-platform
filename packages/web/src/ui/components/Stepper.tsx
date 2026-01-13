import { cn } from "../../lib/utils";
import { Step, StepperVariants, StepTrailVariants } from "./Stepper.types";
import { CheckIcon } from "@heroicons/react/16/solid";
import React, { Fragment, useMemo } from "react";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

type Props = {
  /** Stepper icon variant */
  /** Stepper variant */
  stepperVariant?: StepperVariants;
  /** Step trail variant */
  stepTrailVariant?: StepTrailVariants;
  /** Add margin symbol and trail */
  addTrailMargin?: boolean;
  /** Steps details or Number of steps */
  steps: Step[] | number;
  /** Active step index */
  activeStepIndex: number;
  classes?: {
    /** root container className */
    root?: string;
    /** step container className */
    step?: string;
    /** trail className */
    trail?: string;
    /** title className */
    title?: string;
  };
};

const stepperRoot = tv({
  base: "flex items-center",
  variants: {
    stepperVariant: {
      [StepperVariants.HORIZONTAL]: "flex-row pb-6",
      [StepperVariants.VERTICAL]: "flex-col",
    },
  },
});

const stepperTrail = tv({
  base: "flex-1 border-tertiary",
  variants: {
    stepTrailVariant: {
      [StepTrailVariants.DOTTED]: "!border-dotted",
      [StepTrailVariants.SOLID]: "!border-solid",
    },
  },
});

export const Stepper = ({
  stepperVariant = StepperVariants.HORIZONTAL,
  stepTrailVariant = StepTrailVariants.SOLID,
  addTrailMargin,
  steps,
  activeStepIndex,
  classes,
}: Readonly<Props>) => {
  const isVariantVertical = stepperVariant === StepperVariants.VERTICAL;
  const rootContainerClasses = stepperRoot({
    stepperVariant,
    className: classes?.root,
  });
  const stepTrailClasses = stepperTrail({
    stepTrailVariant,
    className: twMerge(
      isVariantVertical && "!border-r-2",
      !isVariantVertical && "!border-t-2",
      isVariantVertical && addTrailMargin && "my-8",
      !isVariantVertical && addTrailMargin && "mx-8",
      classes?.trail,
    ),
  });

  const stepsDetails = useMemo(
    () =>
      typeof steps === "number"
        ? Array(steps)
            .fill(null)
            .map((_, i) => ({ id: i + 1, title: "" }))
        : steps,
    [steps],
  );

  return (
    <div className={rootContainerClasses}>
      {stepsDetails?.map(({ id, title }, index) => {
        const isPassed = activeStepIndex > index;
        const isActive = activeStepIndex === index;
        const isFirstStep = index === 0;
        const stepClasses = twMerge(
          "relative flex text-action-tertiary-hover",
          isActive && "!text-action-primary",
          classes?.step,
        );
        return (
          <Fragment key={id}>
            {!isFirstStep && (
              <div
                className={cn(stepTrailClasses, {
                  "border-information": isPassed || isActive,
                  "background-information": isPassed,
                })}
              />
            )}
            <div className={stepClasses}>
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-primary",
                  {
                    "!border-[currentColor]": isActive,
                    "border-action bg-action-primary !text-action-secondary":
                      isPassed,
                  },
                )}
              >
                {isPassed ? (
                  <CheckIcon className="h-4 w-4" />
                ) : (
                  <span className="h-5 w-4 text-sm font-medium">
                    {(index + 1).toString().padStart(2, "0")}
                  </span>
                )}
              </div>
              {!!title && (
                <span
                  className={twMerge(
                    "absolute text-sm text-[currentColor]",
                    isVariantVertical && "left-10 top-1/2 -translate-y-1/2",
                    !isVariantVertical &&
                      "left-1/2 top-full mt-2 -translate-x-1/2 leading-none",
                    classes?.title,
                  )}
                >
                  {title}
                </span>
              )}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
};
