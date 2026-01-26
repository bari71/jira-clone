import {redirect } from 'next/navigation';
import { getCurrent } from '@/features/auth/queries';
import { MembersList } from '@/features/clients/components/members-list';

const ClientIdMembersPage = async () => {
    const user = await getCurrent();
    if (!user) {
        redirect('/sign-in');
    }

    return (
        <div className='w-full lg:max-w-xl'>
            <MembersList />
        </div>
    )
}

export default ClientIdMembersPage;