import { useQueryState, parseAsBoolean, parseAsString } from "nuqs";

export const useEditPropertyModal = () => {
    const [propertyId, setPropertyId] = useQueryState(
        'edit-property', 
        parseAsString
    )

    const open = (id: string) => setPropertyId(id);
    const close = () => setPropertyId(null);

    return {
        propertyId,
        open,
        close,
        setPropertyId,
    }
}