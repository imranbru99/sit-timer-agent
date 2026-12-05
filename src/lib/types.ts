export type AppRole = "ADMIN" | "STAFF" | "USER";

export type FormState = {
  error?: string;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnSit: boolean;
  role: AppRole;
  permissions: string[];
};
