import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrent } from "@/features/auth/queries";
import { getClients } from "@/features/clients/queries";
import { ClientAvatar } from "@/features/clients/components/client-avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ClientsLandingPage = async () => {
    const user = await getCurrent();
    if (!user) {
        redirect("/sign-in");
    }

    const clients = await getClients();

    return (
        <div className="w-full max-w-3xl">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-2xl font-semibold">Clients</h1>
                    <p className="text-sm text-muted-foreground">
                        Select a client to continue.
                    </p>
                </div>
                <Button asChild>
                    <Link href="/clients/create">Create Client</Link>
                </Button>
            </div>

            {clients.total === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="p-8 text-center">
                        <p className="text-sm text-muted-foreground">
                            You don&apos;t have any clients yet.
                        </p>
                        <Button asChild className="mt-4">
                            <Link href="/clients/create">Create your first client</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {clients.documents.map((client) => (
                        <Link key={client.$id} href={`/clients/${client.$id}`}>
                            <Card className="hover:opacity-80 transition">
                                <CardContent className="p-4 flex items-center gap-3">
                                    <ClientAvatar
                                        name={client.name}
                                        image={client.imageUrl}
                                        className="size-10"
                                    />
                                    <div className="flex flex-col">
                                        <p className="text-sm font-medium">{client.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Click to open
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ClientsLandingPage;

