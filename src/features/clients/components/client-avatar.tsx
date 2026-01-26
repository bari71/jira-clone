import { cn } from "@/lib/utils";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ClientAvatarProps {
    image?: string;
    name: string;
    className?: string;
}

export const ClientAvatar = ({
    image,
    name,
    className,
}: ClientAvatarProps) => {
    if (image) {
        return (
            <div className={cn("relative size-10 rounded-md overflow-hidden", className)}>
                <Image src={image} alt={name} fill className="object-cover"/>
            </div>
        )
    }

    return (
        <Avatar className={cn('size-10 rounded-md', className)}>
            <AvatarFallback className="text-white rounded-md bg-blue-600 font-semibold text-lg uppercase">
                {name[0]}
            </AvatarFallback>
        </Avatar>
    )
}