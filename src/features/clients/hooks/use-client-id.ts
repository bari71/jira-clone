import { useParams } from "next/navigation";

export const useClientId = () => {
    const params = useParams();
    return params.clientId as string;
}