export type PersonalInfo = {
  displayPicture?: string | MediaSource;
  firstName: string;
  lastName: string;
  email?: string;
};

export type CompanyInfo = {
  companyLogo?: string | MediaSource;
  orgName?: string;
  contactPersonFirstName?: string;
  contactPersonLastName?: string;
  contactPersonEmail?: string;
  companyContactPerson?: PersonalInfo;
};

export type APIKey = {
  id: string;
  name: string;
  key: string;
  createdAt?: Date;
};

export type ChangePasswordFormData = {
  oldPassword: string;
  newPassword: string;
  RepeatNewPassword: string;
};
