import {
  ConstituenciesResponse,
  ConstituencyResponse,
  TotalResultsResponse,
  UploadResponse,
} from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...options?.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function getConstituencies(
  search?: string,
  page: number = 1
): Promise<ConstituenciesResponse> {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  params.append("page", String(page));
  const queryString = params.toString();
  return fetchAPI<ConstituenciesResponse>(`/api/constituencies?${queryString}`);
}

export async function getConstituency(
  identifier: string | number
): Promise<ConstituencyResponse> {
  return fetchAPI<ConstituencyResponse>(`/api/constituencies/${identifier}`);
}

export async function getTotalResults(): Promise<TotalResultsResponse> {
  return fetchAPI<TotalResultsResponse>("/api/results");
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return fetchAPI<UploadResponse>("/api/upload", {
    method: "POST",
    body: formData,
  });
}
