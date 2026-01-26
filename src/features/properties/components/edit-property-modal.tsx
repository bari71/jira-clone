"use client";

import { ResponsiveModal } from "@/components/ui/responsive-modal";
import { CreatePropertyFormWrapper } from "./create-property-form-wrapper";
import { useEditPropertyModal } from "../hooks/use-edit-property-modal";
import { EditPropertyFormWrapper } from "./edit-property-form-wrapper";

export const EditPropertyModal = () => {
    const { propertyId, close } = useEditPropertyModal();

    return (
        <ResponsiveModal open={!!propertyId} onOpenChange={close}>
            {propertyId && (
                <EditPropertyFormWrapper id={propertyId} onCancel={close} />
            )}
        </ResponsiveModal>
    )
}