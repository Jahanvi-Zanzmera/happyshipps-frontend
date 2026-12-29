// Define a more specific interface based on your data structure
export interface DataItem {
    [key: string]: string | number | boolean | DataItem | null; // Extend with nested objects as needed
}

function flattenArray(array: DataItem[]): DataItem[] {
    return array.map(item => flattenObject(item));
}
function flattenObject(obj: DataItem, prefix: string = ''): DataItem {
    return Object.keys(obj).reduce((acc: DataItem, key: string) => {
        const value = obj[key];
        const newKey = prefix ? `${prefix}.${key}` : key;

        if (value && typeof value === 'object' && !Array.isArray(value)) {
            // Recursively flatten nested objects
            Object.assign(acc, flattenObject(value as DataItem, newKey));
        } else if (Array.isArray(value)) {
            // Handle arrays by flattening each element with an index
            value.forEach((item, index) => {
                if (item && typeof item === 'object') {
                    Object.assign(acc, flattenObject(item as DataItem, `${newKey}[${index}]`));
                }else {
                    acc[`${newKey}[${index}]`] = item == null ? "null" : item;
                }
            });
        } else {
            acc[newKey] = value === null ? "null" : value;
        }

        return acc;
    }, {});
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const exportToCSV = (data: any[], filename: string) => {
    if (!data || !data.length) return;

    const flattenedData = flattenArray(data);

    const headers = Object.keys(flattenedData[0]);
    const csvRows = [headers.join(",")];

    flattenedData.forEach(item => {
        const values = headers.map(header => JSON.stringify(item[header] ?? ""));
        csvRows.push(values.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
