import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/queries";
import { PropertyIdClient } from "./client";

const PropertyIdPage = async () => {
    const user = await getCurrent();
    if (!user) redirect('/sign-in');


    return <PropertyIdClient/>
}

export default PropertyIdPage;