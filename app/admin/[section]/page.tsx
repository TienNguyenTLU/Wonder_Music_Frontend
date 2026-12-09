import AdminWorkspace from "../../Components/AdminWorkspace"
import Protector from "../../Components/Protector"

export default function AdminSectionPage() {
  return (
    <Protector>
      <AdminWorkspace />
    </Protector>
  )
}
