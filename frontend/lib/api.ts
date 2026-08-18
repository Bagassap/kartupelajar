import axios from "axios";
import type { Student, StudentFormValues } from "@/types/student";
import type { AuthUser, LoginResponse } from "@/types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const TOKEN_KEY = "kartu_pelajar_token";

export const api = axios.create({
  baseURL: API_URL,
});

// sessionStorage (not localStorage) is deliberate: it's cleared when the
// browser/tab closes, so closing the browser logs the user out instead of
// keeping them signed in indefinitely.
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setToken(null);
    }
    return Promise.reject(error);
  }
);

export function getPhotoUrl(fotoPath: string | null): string | null {
  if (!fotoPath) return null;
  return `${API_URL}${fotoPath}`;
}

function toFormData(values: Omit<StudentFormValues, "foto"> & { foto?: File | null }) {
  const formData = new FormData();
  formData.append("nama", values.nama);
  formData.append("nis", values.nis);
  formData.append("nisn", values.nisn);
  formData.append("tempat_lahir", values.tempat_lahir);
  formData.append("tanggal_lahir", values.tanggal_lahir);
  formData.append("jenis_kelamin", values.jenis_kelamin);
  formData.append("alamat_sekolah", values.alamat_sekolah);
  formData.append("no_telp_sekolah", values.no_telp_sekolah);
  if (values.foto) {
    formData.append("foto", values.foto);
  }
  return formData;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/api/auth/login", { username, password });
  return data;
}

export async function getMe(): Promise<AuthUser> {
  const { data } = await api.get<AuthUser>("/api/auth/me");
  return data;
}

export async function getMyStudent(): Promise<Student> {
  const { data } = await api.get<Student>("/api/students/me");
  return data;
}

export async function listStudents(): Promise<Student[]> {
  const { data } = await api.get<Student[]>("/api/students");
  return data;
}

export async function getStudent(id: number | string): Promise<Student> {
  const { data } = await api.get<Student>(`/api/students/${id}`);
  return data;
}

export async function createStudent(
  values: Omit<StudentFormValues, "foto"> & { foto?: File | null }
): Promise<Student> {
  const { data } = await api.post<Student>("/api/students", toFormData(values), {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function updateStudent(
  id: number | string,
  values: Omit<StudentFormValues, "foto"> & { foto?: File | null }
): Promise<Student> {
  const { data } = await api.put<Student>(`/api/students/${id}`, toFormData(values), {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function deleteStudent(id: number | string): Promise<void> {
  await api.delete(`/api/students/${id}`);
}
