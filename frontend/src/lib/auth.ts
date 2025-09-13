import { cookies } from "next/headers";
import { apiClient } from "./api-client";

export interface SessionPayload {
  userId: string;
  sessionId: string;
  iat: number;
  exp: number;
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) {
      return null;
    }

    // Verify session with backend, passing the token
    const response = await apiClient.getCurrentUser(token);
    if (response.success && response.data) {
      // Return a mock session payload for compatibility
      return {
        userId: response.data.id,
        sessionId: "mock-session-id", // Backend handles session management
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
      };
    }

    return null;
  } catch (error) {
    console.error("Error verifying session:", error);
    return null;
  }
}

export async function terminateCurrentSession(): Promise<void> {
  try {
    await apiClient.terminateCurrentSession();
  } catch (error) {
    console.error("Error terminating session:", error);
  }
}
