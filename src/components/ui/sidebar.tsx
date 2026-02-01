import Link from "next/link"
import Image from "next/image"
import { Separator } from "./separator"
import { Navigation } from "./navigation"
import { ClientSwitcher } from "./client-switcher"

export const Sidebar = () => {
    return (
        <aside className="h-full bg-neutral-100 p-4 w-full">
            <Link href='/'>
                <Image src="/logo.svg" alt="logo" width={164} height={48} />
            </Link>
            <Link
                href="/clients"
                className="mt-3 inline-block text-sm font-medium text-neutral-500 hover:text-primary transition"
            >
                All Clients
            </Link>
            <Separator className="my-4"/>
            <ClientSwitcher/>
            <Separator className="my-4"/>
            <Navigation/>
        </aside>
    )
}