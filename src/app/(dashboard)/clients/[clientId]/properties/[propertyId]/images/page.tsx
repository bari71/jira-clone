import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/queries";
import { ImagesClient } from "./client";

const ImagesPage = async () => {
    const user = await getCurrent();
    if (!user) redirect('/sign-in');

    return <ImagesClient />
}

export default ImagesPage;

