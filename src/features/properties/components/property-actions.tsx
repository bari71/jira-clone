import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ExternalLinkIcon, PencilIcon, TrashIcon } from "lucide-react";
import { useDeleteProperty } from "../api/use-delete-property";
import { useConfirm } from "@/hooks/use-confirm";
import { useRouter } from "next/navigation";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { useEditPropertyModal } from "../hooks/use-edit-property-modal";

interface PropertyActionsProps {
    id: string;
    children: React.ReactNode;
}

export const PropertyActions = ({ id, children }: PropertyActionsProps) => {
    const router = useRouter();
    const clientId = useClientId();

    const { open } = useEditPropertyModal();

    const [ConfirmDialog, confirm] = useConfirm(
        "Delete Property",
        "This action cannot be undone.",
        "destructive"
    )

    const { mutate, isPending } = useDeleteProperty();

    const onDelete = async () => {
        const ok = await confirm();
        if (!ok) return;
        mutate({ param: { propertyId: id } });
    }

    const onOpenProperty = () => {
        router.push(`/clients/${clientId}/properties/${id}`);
    }

    return (
        <div className="flex justify-end">
            <ConfirmDialog />
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    {children}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem
                        onClick={onOpenProperty}
                        className="font-medium p-[10px]"
                    >
                        <ExternalLinkIcon className="size-4 mr-2 stroke-2" />
                        Property Details
                    </DropdownMenuItem>

                    <DropdownMenuItem
                        onClick={() => open(id)}
                        className="font-medium p-[10px]"
                    >
                        <PencilIcon className="size-4 mr-2 stroke-2" />
                        Edit Property
                    </DropdownMenuItem>


                    <DropdownMenuItem
                        onClick={onDelete}
                        disabled={isPending}
                        className="text-amber-700 focus:text-amber-700 font-medium p-[10px]"
                    >
                        <TrashIcon className="size-4 mr-2 stroke-2" />
                        Delete Property
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
};