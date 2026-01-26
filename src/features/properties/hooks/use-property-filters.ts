import { parseAsString, parseAsStringEnum, useQueryStates } from "nuqs";

import { PropertyStatus } from "../types";

export const usePropertyFilters = () => {
    return useQueryStates({
        status: parseAsStringEnum(Object.values(PropertyStatus)),
        assigneeId: parseAsString,
        search: parseAsString,
        dueDate: parseAsString,
    })
}