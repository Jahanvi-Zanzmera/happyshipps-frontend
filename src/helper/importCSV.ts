/* eslint-disable @typescript-eslint/no-explicit-any */
import Papa from 'papaparse';
import { adminApi } from '@/api/admin';
import { ImportOrderPayload } from '@/api/admin/types';
import type { ToastFunction } from '@/hooks/ui/use-toast';

interface ImportToCSVParams {
    file: File;
    toast: ToastFunction;
    service: string;
}

export const importToCSV = ({ file, toast, service }: ImportToCSVParams) => {
    Papa.parse(file, {
        header: true,
        complete: async (results: any) => {
            try {
                const orders: ImportOrderPayload[] = results.data.map((row: any) => {
                    if (service === 'SHIPPO') {
                        return {
                            toAddress: "",
                            fromAddress: "",
                            parcel: {
                                length: parseFloat(row['Order Weight'] || '0'),
                                width: parseFloat(row['Order Weight'] || '0'),
                                height: parseFloat(row['Order Weight'] || '0'),
                                weight: parseFloat(row['Order Weight'] || '0'),
                                predefined_package: ""
                            },
                            carrier: row['carrier'] || "",
                            service: row['service'] || "",
                            trackingNumber: row['trackingNumber'] || '',
                            metadata: {
                                orderId: row['orderId'] || '',
                                userId: row['userId'] || ''
                            }
                        };
                    } else if (service === 'EASYPOST') {
                        return {
                            toAddress: "",
                            fromAddress: "",
                            parcel: {
                                length: parseFloat(row['parcel.length'] || '0'),
                                width: parseFloat(row['parcel.width'] || '0'),
                                height: parseFloat(row['parcel.height'] || '0'),
                                weight: parseFloat(row['parcel.weight'] || '0'),
                                predefined_package: row['parcel.predefined_package'] || ""
                            },
                            carrier: row['carrier'] || "",
                            service: row['service'] || "",
                            trackingNumber: row['trackingNumber'] || '',
                            metadata: {
                                orderId: row['orderId'] || '',
                                userId: row['userId'] || ''
                            }
                        };
                    }
                    throw new Error('Invalid service selected');
                });

                const validOrders = orders.filter(order =>
                    order.metadata.orderId &&
                    order.metadata.userId &&
                    order.parcel.weight > 0
                );

                if (validOrders.length === 0) {
                    toast({
                        title: "Error",
                        description: "No valid orders found in the CSV file.",
                        variant: "destructive",
                    });
                    return;
                }

                const response = await adminApi.MapManualOrders(validOrders);

                if (response && Array.isArray(response) && response.length > 0) {
                    toast({
                        title: "Success",
                        description: `Successfully imported ${validOrders.length} orders.`,
                        variant: "primary",
                    });
                } else {
                    toast({
                        title: "Error",
                        description: "Failed to import orders.",
                        variant: "destructive",
                    });
                }
            } catch (error) {
                console.error('Error importing orders:', error);
                toast({
                    title: "Error",
                    description: "An error occurred while importing orders.",
                    variant: "destructive",
                });
            }
        },
        error: (error) => {
            console.error('Error parsing CSV:', error);
            toast({
                title: "Error",
                description: "Failed to parse CSV file.",
                variant: "destructive",
            });
        }
    });
};