"use client";

import { useState, useEffect } from "react";
import { getUsers, deleteUser } from "@/lib/actions/user-actions";
import { UserTable } from "./user-table";
import { CreateUserModal } from "./create-user-modal";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCw, Users, UserCheck, Activity, Clock } from "lucide-react";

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

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

export function UserDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 6,
    totalCount: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchUsers = async (page: number = 1) => {
    setIsLoading(true);
    try {
      const result = await getUsers(page, 6);
      setUsers(result.users);
      setPagination(result.pagination);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(userId);
        await fetchUsers(pagination.page);
      } catch (error) {
        console.error("Failed to delete user:", error);
      }
    }
  };

  const handlePageChange = (page: number) => {
    fetchUsers(page);
  };

  const handleUserCreated = () => {
    setShowCreateModal(false);
    fetchUsers(pagination.page);
  };

  const activeUsers = users.filter(user => user.status === "ACTIVE").length;
  const totalLogins = users.reduce((sum, user) => sum + user.loginCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground">
            User Management
          </h2>
          <p className="text-muted-foreground mt-1">
            Manage and monitor user accounts and sessions
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            onClick={() => fetchUsers(pagination.page)}
            variant="outline"
            size="sm"
            disabled={isLoading}
            className="cursor-pointer transition-all duration-200 hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="cursor-pointer transition-all duration-200 hover:scale-105"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card p-6 rounded-lg border border-border cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold text-foreground">{pagination.totalCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Active Users</p>
              <p className="text-2xl font-bold text-foreground">{activeUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Logins</p>
              <p className="text-2xl font-bold text-foreground">{totalLogins}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Avg. Logins</p>
              <p className="text-2xl font-bold text-foreground">
                {pagination.totalCount > 0 ? Math.round(totalLogins / pagination.totalCount) : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      <UserTable
        users={users}
        pagination={pagination}
        isLoading={isLoading}
        onDeleteUser={handleDeleteUser}
        onPageChange={handlePageChange}
      />

      {showCreateModal && (
        <CreateUserModal
          onClose={() => setShowCreateModal(false)}
          onUserCreated={handleUserCreated}
        />
      )}
    </div>
  );
}
