'use client';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent
} from '@/components/ui/card'
import { Separator } from '@radix-ui/react-separator';
import Link from 'next/link';
import { useJoinClient } from '../api/use-join-client';
import { useInviteCode } from '../hooks/use-invite-code';
import { useClientId } from '../hooks/use-client-id';
import { useRouter } from 'next/navigation';

interface JoinClientFormProps {
    initialValues: {
        name: string;
    }
}

export const JoinClientForm = ({
    initialValues
} : JoinClientFormProps) => {
    const router = useRouter();
    const clientId = useClientId();
    const inviteCode = useInviteCode();
    const { mutate, isPending } = useJoinClient();

    const onSubmit = () => {
        mutate({
            param: { clientId },
            json: { code: inviteCode }
        }, {
            onSuccess: ({ data }) => {
                router.push(`/clients/${data.$id}`);
            }
        })
    }


    return (
        <Card className='w-full h-full border-none shadow-none'>
            <CardHeader className='p-7'>
                <CardTitle className='text-xl font-bold'>
                    Join Client
                </CardTitle>
                <CardDescription>
                    You&apos;ve been invited to join <strong>{initialValues.name}</strong> client.
                </CardDescription>
            </CardHeader>
            <div className='px-7'>
                <Separator />
            </div>
            <CardContent className='p-7'>
                <div className='flex flex-col lg:flex-row gap-2 items-center justify-between'>
                    <Button
                        variant='secondary'
                        type='button'
                        size='lg'
                        asChild
                        className='w-full lg:w-fit'
                        disabled={isPending}
                    >
                        <Link href='/'>
                            Cancel
                        </Link>
                    </Button>
                    <Button
                        size='lg'
                        className='w-full lg:w-fit'
                        type='button'
                        onClick={onSubmit}
                        disabled={isPending}
                    >
                        Join Client
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}