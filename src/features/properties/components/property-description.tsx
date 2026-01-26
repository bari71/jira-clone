import { PencilIcon, XIcon } from "lucide-react";
import { Property } from "../types";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useUpdateProperty } from "../api/use-update-property";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";

interface PropertyDescriptionProps {
    property: Property; 
}

export const PropertyDescription = ({ property }: PropertyDescriptionProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [value, setValue] = useState(property.description);

    const { mutate, isPending } = useUpdateProperty();

    const handleSave = () => {
        mutate({
            json: { description: value },
            param: { propertyId: property.$id } 
        }, {
            onSuccess: () => {
                setIsEditing(false);
            }
        })
    }

    return (
        <div className='p-4 border rounded-lg'>
            <div className='flex items-center justify-between'>
                <p className='text-lg font-semibold'>Overview</p>
                <Button size='sm' variant='secondary' onClick={() => setIsEditing((prev) => !prev)}>
                    {isEditing ? (
                        <XIcon className='size-4 mr-2'/>
                    ) : (
                        <PencilIcon className="size-4 mr-2"/>
                    )}
                    {isEditing ? 'Cancel' : 'Edit'}
                </Button>
            </div>
            <Separator className='my-4'/>
            {isEditing ? (
                <div className="flex flex-col gap-y-4">
                    <Textarea
                        placeholder="Enter your description"
                        value={value}
                        rows={4}
                        onChange={(e) => setValue(e.target.value)}
                        disabled={isPending}
                    />
                    <Button size='sm' className="w-fit ml-auto" onClick={handleSave} disabled={isPending}>
                        {isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            ) : (
                <div>
                    {property.description || (
                        <span className='text-muted-foreground'>
                            No description provided
                        </span>
                    )}
                </div>
            )}
        </div>
    )
}