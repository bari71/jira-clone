'use client'

import { useGetClients } from "@/features/clients/api/use-get-clients";
import { RiAddCircleFill } from "react-icons/ri";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ClientAvatar } from "@/features/clients/components/client-avatar";
import { useRouter } from "next/navigation";
import { useClientId } from "@/features/clients/hooks/use-client-id";
import { useCreateClientModal } from "@/features/clients/hooks/use-create-client-modal";

export const ClientSwitcher = () => {
    const clientId = useClientId();
    const router = useRouter();
    const { data: clients } = useGetClients();
    const { open } = useCreateClientModal();

    const onSelect = (clientId: string) => {
        router.push(`/clients/${clientId}`);
    }

    return (
        <div className="flex flex-col gap-y-2">
            <div className="flex items-center justify-between">
                <p className="text-xs uppercase text-neutral-500">Clients</p>
                <RiAddCircleFill onClick={open} className="size-5 text-neutral-500 cursor-pointer hover:opacity-75 transition" />
            </div>
            <Select onValueChange={onSelect} value={clientId}>
                <SelectTrigger className="w-full bg-neutral-200 font-medium p-1">
                    <SelectValue placeholder="No client selected" />
                </SelectTrigger>
                <SelectContent>
                    {clients?.documents.map((client) => (
                        <SelectItem key={client.$id} value={client.$id}>
                            <div className='flex justify-start items-center gap-3 font-medium'>
                                <ClientAvatar name={client.name} image={client.imageUrl}/>
                                <span className="truncate">{client.name}</span>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}