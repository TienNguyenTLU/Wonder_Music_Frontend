import AdminWorkspace from "../Components/AdminWorkspace"
import Protector from "../Components/Protector"

export default function AdminLayout() {
  return (
    <Protector requiredRole="ADMIN">
      <AdminWorkspace />
    </Protector>
  )
}
