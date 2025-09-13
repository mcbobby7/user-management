const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    token?: string
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;

    // Use provided token or get from cookies
    const authToken = token || this.getToken();

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  private getToken(): string | null {
    if (typeof document === "undefined") return null;

    const cookies = document.cookie.split(";");
    const sessionCookie = cookies.find((cookie) =>
      cookie.trim().startsWith("session=")
    );

    return sessionCookie ? sessionCookie.split("=")[1] : null;
  }

  // User endpoints
  async createUser(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) {
    return this.request("/users/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  async signIn(credentials: { email: string; password: string }) {
    return this.request("/users/signin", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  async getUsers(page: number = 1, limit: number = 6, token?: string) {
    return this.request(`/users?page=${page}&limit=${limit}`, {
      method: "GET",
    }, token);
  }


  async updateUser(
    id: string,
    userData: {
      firstName?: string;
      lastName?: string;
      email?: string;
      status?: "ACTIVE" | "INACTIVE";
    },
    token?: string
  ) {
    return this.request(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    }, token);
  }

  async deleteUser(id: string, token?: string) {
    return this.request(`/users/${id}`, {
      method: "DELETE",
    }, token);
  }

  // Session endpoints
  async getCurrentUser(token?: string) {
    return this.request("/sessions/me", {
      method: "GET",
    }, token);
  }

  async terminateCurrentSession(token?: string) {
    return this.request("/sessions/current", {
      method: "DELETE",
    }, token);
  }

}

export const apiClient = new ApiClient(API_BASE_URL);
