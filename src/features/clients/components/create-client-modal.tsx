'use client'

import { ResponsiveModal } from "@/components/ui/responsive-modal";

import { CreateClientForm } from "./create-client-form";
import { useCreateClientModal } from "../hooks/use-create-client-modal";

export const CreateClientModal = () => {
    const { isOpen, setIsOpen, close } = useCreateClientModal();

    return (
        <ResponsiveModal open={isOpen} onOpenChange={setIsOpen}>
            <CreateClientForm onCancel={close} />
        </ResponsiveModal>
    )
}