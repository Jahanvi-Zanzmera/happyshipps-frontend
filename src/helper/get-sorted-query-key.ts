import { isUndefined, omitBy, sortBy } from "lodash";

export const createSortedQueryKey = (baseKey: string[], params: Record<string, unknown>) => {
    // Omit keys with undefined values
    const filteredParams = omitBy(params, isUndefined);
    
    // Sort the keys alphabetically
    const sortedKeys = sortBy(Object.keys(filteredParams));
    
    // Create the query key by combining the base key with the sorted keys and their values
    return [
        ...baseKey,
        ...sortedKeys.map(key => [key, filteredParams[key]]).flat(),
    ];
};