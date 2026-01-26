import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { PropertyStatus } from "../types";

interface UseGetPropertiesProps {
    clientId: string;
    status?: PropertyStatus | null;
    search?: string | null;
    assigneeId?: string | null;
    dueDate?: string | null;
}

export const useGetProperties = ({ 
    clientId, 
    status, 
    search, 
    assigneeId, 
    dueDate 
}: UseGetPropertiesProps) => {
    const query = useQuery({
        queryKey: [
            'properties', 
            clientId,
            status,
            search,
            assigneeId,
            dueDate,
        ],
        queryFn: async () => {
            const response = await client.api.properties.$get({
                query: {
                    clientId,
                    status: status ?? undefined,
                    search: search ?? undefined,
                    assigneeId: assigneeId ?? undefined,
                    dueDate: dueDate ?? undefined,
                }
            })

            if (!response.ok) {
                throw new Error('Failed to get properties');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}