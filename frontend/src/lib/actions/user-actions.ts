"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import {
  createUserSchema,
  updateUserSchema,
  signInSchema,
} from "@/lib/validations";

export async function createUser(formData: FormData) {
  const rawData = {
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const validatedData = createUserSchema.parse(rawData);

  try {
    const response = await apiClient.createUser(validatedData);
    return { success: true, user: response.data };
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to create user"
    );
  }
}

export async function signIn(formData: FormData) {
  const rawData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validatedData = signInSchema.parse(rawData);

  try {
    const response = await apiClient.signIn(validatedData);

    // Set cookie and redirect
    const { cookies } = await import("next/headers");
    (await cookies()).set("session", response.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    redirect("/dashboard");
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to sign in"
    );
  }
}

export async function signInWithoutRedirect(formData: FormData) {
  const rawData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const validatedData = signInSchema.parse(rawData);

  try {
    const response = await apiClient.signIn(validatedData);

    // Set cookie
    const { cookies } = await import("next/headers");
    (await cookies()).set("session", (response.data as any).token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return { success: true };
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to sign in"
    );
  }
}

export async function signOut() {
  try {
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get("session")?.value;

    if (token) {
      await apiClient.terminateCurrentSession(token);
    }
  } catch (error) {
    console.error("Error terminating session:", error);
  }

  const { cookies } = await import("next/headers");
  (await cookies()).delete("session");

  redirect("/");
}

export async function getUsers(page: number = 1, limit: number = 6) {
  try {
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get("session")?.value;

    const response = await apiClient.getUsers(page, limit, token);
    return {
      users: response.data || [],
      pagination: response.pagination
        ? {
            page: response.pagination.page,
            limit: response.pagination.limit,
            totalCount: response.pagination.total,
            totalPages: response.pagination.pages,
          }
        : {
            page: 1,
            limit: limit,
            totalCount: 0,
            totalPages: 0,
          },
    };
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch users"
    );
  }
}

export async function updateUser(userId: string, formData: FormData) {
  const rawData = {
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    status: formData.get("status") as string,
  };

  const validatedData = updateUserSchema.parse(rawData);

  try {
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get("session")?.value;

    const response = await apiClient.updateUser(userId, validatedData, token);
    revalidatePath("/dashboard");
    return { success: true, user: response.data };
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to update user"
    );
  }
}

export async function deleteUser(userId: string) {
  try {
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get("session")?.value;

    await apiClient.deleteUser(userId, token);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Failed to delete user"
    );
  }
}

export async function getCurrentUser() {
  try {
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get("session")?.value;

    if (!token) {
      return null;
    }

    const response = await apiClient.getCurrentUser(token);
    return response.data;
  } catch (error) {
    console.error("Error fetching current user:", error);
    return null;
  }
}
