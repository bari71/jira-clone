import { redirect } from "next/navigation";

import { getCurrent } from "@/features/auth/queries";
import { PropertyViewSwitcher } from "@/features/properties/components/property-view-switcher";


const PropertiesPage = async () => {
    const user = await getCurrent();
    if (!user) redirect('/sign-in');

    return (
        <div className='h-full flex flex-col'>
            <PropertyViewSwitcher />
        </div>
    )
}

export default PropertiesPage;