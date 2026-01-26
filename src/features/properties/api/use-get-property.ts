import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { PropertyStatus } from "../types";

interface useGetPropertyProps {
    propertyId: string;
}

export const useGetProperty = ({ propertyId }: useGetPropertyProps) => {
    const query = useQuery({
        queryKey: ['property', propertyId],
        queryFn: async () => {
            const response = await client.api.properties[':propertyId'].$get({ param: { propertyId } });

            if (!response.ok) {
                throw new Error('Failed to get property');
            }

            const { data } = await response.json();
            
            return data;
        }
    })
    return query;
}