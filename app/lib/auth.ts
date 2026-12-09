export function hasAdminRole(roles?: readonly string[]) {
  return roles?.some((role) => {
    const normalizedRole = role.trim().toUpperCase()
    return normalizedRole === "ADMIN" || normalizedRole === "ROLE_ADMIN"
  }) ?? false
}
