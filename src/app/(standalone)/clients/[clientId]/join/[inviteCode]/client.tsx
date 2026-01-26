'use client';

import { PageError } from "@/components/page-error";
import { PageLoader } from "@/components/page-loader";
import { useGetClient } from "@/features/clients/api/use-get-client";
import { useGetClientInfo } from "@/features/clients/api/use-get-client-info";
import { JoinClientForm } from "@/features/clients/components/join-client-form";
import { useClientId } from "@/features/clients/hooks/use-client-id";

export const ClientIdJoinClient = () => {
    const clientId = useClientId();
    const { data: initialValues, isLoading } = useGetClientInfo({ clientId });
    
    if (isLoading) {
        return <PageLoader />
    }

    if (!initialValues) {
        return <PageError message="Client not found" />
    }
    
    return (
        <div className='w-full lg:max-w-xl'>
            <JoinClientForm initialValues={initialValues} />
        </div>
    )
}