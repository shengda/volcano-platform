export enum StepIconVariants {
  USER = "user",
  CHECK = "check",
  BULLET = "bullet",
}

export enum StepperVariants {
  HORIZONTAL = "horizontal",
  VERTICAL = "vertical",
}

export enum StepTrailVariants {
  DOTTED = "dotted",
  SOLID = "solid",
}

export type Step = {
  id: number;
  title?: string;
};
