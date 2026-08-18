export type Role = "admin" | "siswa";

export interface AuthUser {
  id: number;
  username: string;
  role: Role;
  studentId: number | null;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
