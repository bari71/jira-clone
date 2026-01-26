import { Card, CardContent } from "@/components/ui/card";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { Loader } from "lucide-react";
import { CreatePropertyForm } from "./create-property-form";

interface CreatePropertyFormWrapperProps {
    onCancel: () => void;
}

export const CreatePropertyFormWrapper = ({ onCancel }: CreatePropertyFormWrapperProps) => {
    const clientId = useClientId();

    const { data: members, isLoading: isLoadingMembers } = useGetMembers({ clientId });

    const memberOptions = members?.documents.map((member) => ({
        id: member.$id,
        name: member.name,
    }));

    const isLoading = isLoadingMembers;

    if (isLoading) {
        <Card className='w-full h-[714px] border-none shadow-none'>
            <CardContent className='flex items-center justify-center h-full'>
                <Loader className="size-5 animate-spin text-muted-foreground"/>
            </CardContent>
        </Card>
    }

    return (
        <CreatePropertyForm
            onCancel={onCancel}
            memberOptions={memberOptions ?? []}
        />
    )
    
    
}