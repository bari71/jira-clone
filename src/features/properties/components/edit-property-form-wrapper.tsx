import { Card, CardContent } from "@/components/ui/card";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { Loader } from "lucide-react";
import { EditPropertyForm } from "./edit-property-form";
import { useGetProperty } from "../api/use-get-property";

interface EditPropertyFormWrapper {
    onCancel: () => void;
    id: string;
}

export const EditPropertyFormWrapper = ({ onCancel, id }: EditPropertyFormWrapper) => {
    const clientId = useClientId();

    const { data: initialValues, isLoading: isLoadingProperty } = useGetProperty({ propertyId: id });

    const { data: members, isLoading: isLoadingMembers } = useGetMembers({ clientId });

    const memberOptions = members?.documents.map((member) => ({
        id: member.$id,
        name: member.name,
    }));

    const isLoading = isLoadingMembers || isLoadingProperty;

    if (isLoading) {
        <Card className='w-full h-[714px] border-none shadow-none'>
            <CardContent className='flex items-center justify-center h-full'>
                <Loader className="size-5 animate-spin text-muted-foreground"/>
            </CardContent>
        </Card>
    }


    if (!initialValues) {
        return null
    }

    return (
        <EditPropertyForm
            onCancel={onCancel}
            memberOptions={memberOptions ?? []}
            initialValues={initialValues}
        />
    )
}
