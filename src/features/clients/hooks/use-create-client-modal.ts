import { useQueryState, parseAsBoolean } from "nuqs";

export const useCreateClientModal = () => {
    const [isOpen, setIsOpen] = useQueryState(
        'create-client', 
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