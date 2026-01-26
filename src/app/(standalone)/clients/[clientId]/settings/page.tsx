import { getCurrent } from "@/features/auth/queries";
import { getClient } from "@/features/clients/queries";
import { EditClientForm } from "@/features/clients/components/edit-client-form";
import { redirect } from "next/navigation";
import { ClientIdSettingsClient } from "./client";

const ClientSettingsPage = async () => {
    const user = await getCurrent();
    if (!user) {
        redirect('/sign-in');
    }

    return <ClientIdSettingsClient />
}

export default ClientSettingsPage;