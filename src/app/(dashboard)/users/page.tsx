"use client"

import { useEffect, useState, useCallback } from "react"
import { Users as UsersIcon, Shield, ShieldCheck } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getUsers, updateUserRole, toggleUserActive } from "@/lib/actions/user.actions"
import { useAuth } from "@/context/AuthContext"
import { formatDateTime } from "@/lib/utils/format"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"
import { SearchInput } from "@/components/common/SearchInput"
import { toast } from "sonner"

export default function UsersPage() {
  const { profile } = useAuth()
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await getUsers({ search, role: roleFilter === "all" ? undefined : roleFilter, limit: 50 }) as any
    if (result?.data) setUsers(result.data || [])
    setLoading(false)
  }, [search, roleFilter])

  useEffect(() => { loadData() }, [loadData])

  async function handleToggleRole(user: any) {
    setActionLoading(user.id)
    const newRole = user.role === "owner" ? "staff" : "owner"
    const result = await updateUserRole(user.id, newRole) as any
    if (result?.error) {
      toast.error(result.error as string)
    } else {
      toast.success(`Role updated to ${newRole}`)
      loadData()
    }
    setActionLoading(null)
  }

  async function handleToggleActive(user: any) {
    setActionLoading(user.id)
    const result = await toggleUserActive(user.id) as any
    if (result?.error) {
      toast.error(result.error as string)
    } else {
      toast.success(`User ${result.data?.is_active ? "activated" : "deactivated"}`)
      loadData()
    }
    setActionLoading(null)
  }

  if (profile?.role !== "owner") {
    return <EmptyState title="Access Denied" description="Only owners can manage users." />
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">Manage system users and their roles</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Users</CardTitle>
            <div className="flex gap-2">
              <SearchInput value={search} onChange={setSearch} placeholder="Search users..." />
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-32"><SelectValue placeholder="All Roles" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <PageLoader />
          ) : users.length === 0 ? (
            <EmptyState title="No users found" description="No users match your search." />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">Name</th>
                    <th className="text-left py-2 px-2">Email</th>
                    <th className="text-center py-2 px-2">Role</th>
                    <th className="text-center py-2 px-2">Status</th>
                    <th className="text-left py-2 px-2">Joined</th>
                    <th className="text-right py-2 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u: any) => (
                    <tr key={u.id} className="border-b last:border-0">
                      <td className="py-2 px-2 font-medium">{u.full_name}</td>
                      <td className="py-2 px-2 text-muted-foreground">{u.email}</td>
                      <td className="py-2 px-2 text-center">
                        <Badge variant={u.role === "owner" ? "default" : "secondary"}>
                          {u.role === "owner" ? (
                            <><ShieldCheck className="mr-1 h-3 w-3" /> Owner</>
                          ) : (
                            <><Shield className="mr-1 h-3 w-3" /> Staff</>
                          )}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-center">
                        <Badge variant={u.is_active ? "success" : "destructive"}>
                          {u.is_active ? "Active" : "Disabled"}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">{formatDateTime(u.created_at)}</td>
                      <td className="py-2 px-2 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={actionLoading === u.id || u.id === profile?.id}
                            onClick={() => handleToggleRole(u)}
                          >
                            {u.role === "owner" ? "Make Staff" : "Make Owner"}
                          </Button>
                          <Button
                            variant={u.is_active ? "destructive" : "default"}
                            size="sm"
                            disabled={actionLoading === u.id || u.id === profile?.id}
                            onClick={() => handleToggleActive(u)}
                          >
                            {u.is_active ? "Disable" : "Enable"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
