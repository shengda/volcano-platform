import { Email } from "@fountain/common/src/Email";

export const isAccessListEditor = (email: Email): boolean => {
  return accessListEditors.some((editor) => editor.email === email);
};

export const accessListEditors: ReadonlyArray<{
  firstName: string;
  lastName: string;
  email: Email;
}> = [
  {
    firstName: "Morgan",
    lastName: "Lai",
    email: "morgan@fountainplatform.com",
  },
  {
    firstName: "Morgan",
    lastName: "Lai",
    email: "m@fountainplatform.com",
  },
  {
    firstName: "Hassan",
    lastName: "Khan",
    email: "hassan@fountainplatform.com",
  },
  {
    firstName: "Francisco",
    lastName: "Tarantuviez",
    email: "francisco@fountainplatform.com",
  },
  {
    firstName: "Manu",
    lastName: "Bhardwaj",
    email: "manu@fountainplatform.com",
  },
  {
    firstName: "Theodore",
    lastName: "Messinezis",
    email: "theo@fountainplatform.com",
  },
  {
    firstName: "Vikram",
    lastName: "Baid",
    email: "vik@fountainplatform.com",
  },
  {
    firstName: "Tester",
    lastName: "McTesterson",
    email: "test@fountainplatform.com",
  },
  {
    firstName: "Chelsea",
    lastName: "F",
    email: "chelsea@fountainplatform.com",
  },
  {
    firstName: "Shengda",
    lastName: "F",
    email: "shengda@fountainplatform.com",
  },
  {
    firstName: "Test",
    lastName: "Onboarding",
    email: "marketing@fountainplatform.com",
  },
  {
    firstName: "Chelsea",
    lastName: "Jia",
    email: "chelsea+002@fountainplatform.com",
  },
  {
    firstName: "Francisco",
    lastName: "Tarantuviez",
    email: "francisco+0003@fountainplatform.com",
  },
  {
    firstName: "Chris",
    lastName: "Ling",
    email: "chris@fountainplatform.com",
  },
  {
    firstName: "Leonard",
    lastName: "Milea",
    email: "leo@fountainplatform.com",
  },
  {
    firstName: "Lucas",
    lastName: "Leszko",
    email: "lucas@fountainplatform.com",
  },
  {
    firstName: "Dalton",
    lastName: "Vega",
    email: "dalton@fountainplatform.com",
  },
  {
    firstName: "Lukasz",
    lastName: "Jocz",
    email: "lukasz@fountainplatform.com",
  },
  {
    firstName: "Michal",
    lastName: "Budzynski",
    email: "mbudzynski@fountainplatform.com",
  },
].map((editor) => ({
  ...editor,
  email: Email.ofStringOrThrow(editor.email),
}));
