import { getCurrent } from '@/features/auth/queries';
import { JoinClientForm } from '@/features/clients/components/join-client-form';
import { redirect } from 'next/navigation';
import { ClientIdJoinClient } from './client';


const ClientJoinPage = async () => {
    const user = await getCurrent();
    if (!user) {
        redirect('/sign-in');
    }

    return <ClientIdJoinClient/>
}

export default ClientJoinPage;