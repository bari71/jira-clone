import { getCurrent } from "@/features/auth/queries";
import { CreateClientForm } from "@/features/clients/components/create-client-form"
import { redirect } from "next/navigation";

const ClientCreatePage = async () => {
    const user = await getCurrent();
    if (!user) {
        redirect('/sign-in')
    }
    return (
        <div className="w-full lg:max-w-xl">
            <CreateClientForm />
        </div>
    )
}

export default ClientCreatePage