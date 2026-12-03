
import { useNavigate } from "react-router-dom";

import DestinationForm from "../../components/admin/destinations/DestinationForm";

import {
  createDestination,
} from "../../services/adminDestinationService";

function AdminDestinationCreate() {
  const navigate = useNavigate();

  async function handleCreate(values) {
    const destination =
      await createDestination(values);

    navigate("/admin/destinations", {
      replace: true,

      state: {
        message:
          `${destination.name} was created successfully.`,
      },
    });
  }

  return (
    <DestinationForm
      mode="create"
      onSubmit={handleCreate}
    />
  );
}

export default AdminDestinationCreate;
