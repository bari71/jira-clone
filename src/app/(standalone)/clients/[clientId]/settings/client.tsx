'use client';

import { PageError } from "@/components/page-error";
import { PageLoader } from "@/components/page-loader";
import { useGetClient } from "@/features/clients/api/use-get-client";
import { EditClientForm } from "@/features/clients/components/edit-client-form";
import { useClientId } from "@/features/clients/hooks/use-client-id";

export const ClientIdSettingsClient = () => {
    const clientId = useClientId();
    const { data: initialValues, isLoading } = useGetClient({ clientId });
    
    if (isLoading) {
        return <PageLoader />
    }

    if (!initialValues) {
        return <PageError message="Client not found" />
    }

    return (
        <div className="w-full lg:max-w-xl">
            <EditClientForm initialValues={initialValues} />
        </div>
    )
}