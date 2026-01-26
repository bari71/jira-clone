"use client";

import { ResponsiveModal } from "@/components/ui/responsive-modal";
import { useCreatePropertyModal } from "../hooks/use-create-property-modal";
import { CreatePropertyFormWrapper } from "./create-property-form-wrapper";

export const CreatePropertyModal = () => {
    const { isOpen, setIsOpen, close } = useCreatePropertyModal();

    return (
        <ResponsiveModal open={isOpen} onOpenChange={setIsOpen}>
            <CreatePropertyFormWrapper onCancel={close} />
        </ResponsiveModal>
    )
}