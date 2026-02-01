import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/queries";
import { VideosClient } from "./client";

const VideosPage = async () => {
    const user = await getCurrent();
    if (!user) redirect('/sign-in');

    return <VideosClient />
}

export default VideosPage;

