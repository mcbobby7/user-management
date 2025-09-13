"use client";

import { useState } from "react";
import { updateUser } from "@/lib/actions/user-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  loginCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface EditUserModalProps {
  user: User;
  onClose: () => void;
  onUserUpdated: () => void;
}

export function EditUserModal({
  user,
  onClose,
  onUserUpdated,
}: EditUserModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError("");

    try {
      await updateUser(user.id, formData);
      onUserUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in-0 duration-300">
      <div className="bg-card rounded-2xl shadow-2xl border border-border w-full max-w-lg transform animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="relative p-8 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-1">
                Edit User
              </h3>
              <p className="text-sm text-muted-foreground">
                Update user information and account status
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="absolute -top-2 -right-2 h-8 w-8 rounded-full hover:bg-muted/50 transition-colors"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <form action={handleSubmit} className="px-8 pb-8 space-y-6">
          {/* Name Fields - Side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="firstName"
                className="block text-sm font-semibold text-foreground"
              >
                First Name
              </label>
              <Input
                id="firstName"
                name="firstName"
                type="text"
                defaultValue={user.firstName}
                disabled={user.status === "INACTIVE"}
                className="h-11 px-4 rounded-xl border-2 transition-colors focus:border-primary focus:ring-0"
                placeholder="Enter first name"
              />
              {user.status === "INACTIVE" && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <div className="w-1 h-1 bg-orange-500 rounded-full"></div>
                  Cannot update name for inactive users
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="lastName"
                className="block text-sm font-semibold text-foreground"
              >
                Last Name
              </label>
              <Input
                id="lastName"
                name="lastName"
                type="text"
                defaultValue={user.lastName}
                disabled={user.status === "INACTIVE"}
                className="h-11 px-4 rounded-xl border-2 transition-colors focus:border-primary focus:ring-0"
                placeholder="Enter last name"
              />
              {user.status === "INACTIVE" && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <div className="w-1 h-1 bg-orange-500 rounded-full"></div>
                  Cannot update name for inactive users
                </p>
              )}
            </div>
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-foreground"
            >
              Email Address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={user.email}
              className="h-11 px-4 rounded-xl border-2 transition-colors focus:border-primary focus:ring-0"
              placeholder="user@example.com"
            />
          </div>

          {/* Status Field */}
          <div className="space-y-2">
            <label
              htmlFor="status"
              className="block text-sm font-semibold text-foreground"
            >
              Account Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={user.status}
              className="w-full h-11 px-4 rounded-xl border-2 border-input bg-background text-foreground focus:outline-none focus:border-primary transition-colors"
            >
              <option value="ACTIVE">🟢 Active</option>
              <option value="INACTIVE">🔴 Inactive</option>
            </select>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 dark:bg-red-950/20 dark:border-red-800/30">
              <div className="h-4 w-4 rounded-full bg-red-500 flex-shrink-0"></div>
              <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                {error}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 h-11 rounded-xl font-semibold transition-all hover:bg-muted"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading}
              className="flex-1 h-11 rounded-xl font-semibold bg-primary hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Updating...
                </div>
              ) : (
                "Update User"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
