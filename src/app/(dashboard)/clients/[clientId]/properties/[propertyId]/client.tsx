'use client';

import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";
import { useGetProperty } from "@/features/properties/api/use-get-property";
import { usePropertyId } from "@/features/properties/hooks/use-property-id";
import { Separator } from "@/components/ui/separator";
import { PropertyOverview } from "@/features/properties/components/property-overview";
import { PropertyDescription } from "@/features/properties/components/property-description";
import { Property } from "@/features/properties/types";
import { PropertyAttachments } from "@/features/attachments/components/property-attachments";

export const PropertyIdClient = () => {
    const propertyId = usePropertyId();
    const { data, isLoading } = useGetProperty({ propertyId });

    if (isLoading) {
        return <PageLoader/>
    }

    if (!data) {
        return <PageError message="Property not found" />
    }

    const property = data as Property;
    return (
        <div className="flex flex-col">
            <div className="flex items-center">
                <p className="text-lg font-semibold">{property.name}</p>
            </div>
            <Separator className="my-6"/>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                <PropertyOverview property={property}/>
                <PropertyDescription property={property}/>
            </div>  
            <div className="mt-6">
                <PropertyAttachments propertyId={property.$id} />
            </div>
        </div>
    )
}

export default PropertyIdClient