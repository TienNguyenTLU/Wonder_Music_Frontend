import AdminWorkspace from "../Components/AdminWorkspace"
import Protector from "../Components/Protector"

export default function AdminPage() {
  return (
    <Protector>
      <AdminWorkspace />
    </Protector>
  )
}
