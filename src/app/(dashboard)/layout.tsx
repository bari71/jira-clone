import { Navbar } from "@/components/ui/navbar"
import { Sidebar } from "@/components/ui/sidebar"
import { CreatePropertyModal } from "@/features/properties/components/create-property-modal"
import { EditPropertyModal } from "@/features/properties/components/edit-property-modal"
import { CreateClientModal } from "@/features/clients/components/create-client-modal"

interface DashboardLayoutProps {
    children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    return (
        <div className="min-h-screen">
            <CreateClientModal/>
            <CreatePropertyModal />
            <EditPropertyModal />
            <div className="flex w-full h-full">
                <div className="fixed left-0 top-0 hidden lg:block lg:w-[264px] h-full overflow-y-auto">
                    <Sidebar/>
                </div>
                <div className="lg:pl-[264px] w-full">
                    <div className="mx-auto max-w-screen-2xl h-full">
                        <Navbar/>
                        <main className="h-full py-8 px-6 flex flex-col">
                            {children}
                        </main>
                    </div>
                </div>

            </div>
        </div>
    )
}