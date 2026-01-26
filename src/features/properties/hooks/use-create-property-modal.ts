import { useQueryState, parseAsBoolean } from "nuqs";

export const useCreatePropertyModal = () => {
    const [isOpen, setIsOpen] = useQueryState(
        'create-property', 
        parseAsBoolean.withDefault(false).withOptions({ clearOnDefault: true })
    )

    const open = () => setIsOpen(true);
    const close = () => setIsOpen(false);

    return {
        isOpen,
        open,
        close,
        setIsOpen,
    }
}