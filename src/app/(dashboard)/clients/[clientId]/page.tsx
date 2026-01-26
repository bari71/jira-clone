import { getCurrent } from "@/features/auth/queries";
import { redirect } from "next/navigation";
import { ClientIdClient } from "./client";

const ClientIdPage = async () => {
    const user = await getCurrent();
    if (!user) {
        redirect('/sign-in')
    }
    return <ClientIdClient />
}

export default ClientIdPage;