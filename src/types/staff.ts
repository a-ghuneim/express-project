export interface Staff {
  id: number;
  uuid: string;
  name: string;
  email: string;
  phone_number: string;
  username: string;
  role: "admin" | "librarian" | "assistant";
  created_at: Date;
  updated_at: Date;
}
