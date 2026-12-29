/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import CountrySelect from "@/components/composed/select/country-select/country-select";
import {
    Item,
    MultiSelect,
} from "@/components/composed/select/multi-select/multi-select";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusCircledIcon } from "@radix-ui/react-icons";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";

import { useCreateOrder } from "@/modules/customers/orders/hooks/use-create-order";
import { useUserAddresses } from "@/modules/customers/orders/hooks/use-user-addresses";
import {
    CreateOrderPayload,
    createOrderSchema,
} from "@/modules/customers/orders/schemas/create-order-schema";
import AddressForm from "./address-form";
import { adminApi } from "@/api/admin";
import { orderApi } from "@/api/orders"
import { useQuery } from "@tanstack/react-query";
import usePlacesAutocomplete, { getGeocode } from "use-places-autocomplete";
import { Order, UpdateOrderPayload } from "@/api/orders/types";
import { useToast } from "@/hooks/ui/use-toast";
import { DetailedUser } from "@/api/admin/types";
import { Loader2, Weight } from "lucide-react";

interface OrderFormProps {
    mode?: 'create' | 'update';
    existingOrder?: Order;
    prefilledUser?: DetailedUser;
    userId?: string;
    onSuccess?: () => void;
}

const QuickOrderForm = ({ mode = 'create', existingOrder, prefilledUser, userId, onSuccess }: OrderFormProps) => {
    const { createOrder, initialValues } = useCreateOrder(undefined, () => {
        form.reset({
            toAddress: {
                name: "",
                country: "",
                street1: "",
                street2: "",
                city: "",
                state: "",
                zip: "",
                phone: "",
                email: "",
            },
            fromAddressId: prefilledUser?.pickupAddress?.serviceId || (addresses && addresses.length > 0 ? addresses[0].serviceId : ""),
            shipments: {
                category: "FASHION ACCESSORIES",
                items: ["Ring"],
                quantity: 1,
                price: 2000,
                HSNCode: "71779000",
                SKU: "",
            },
            packageDimension: {
                length: 10,
                width: 10,
                height: 5,
                weight: 100,
            },
            note: "",
        });

        // Reset these fields and state
        setSelectedCategory("FASHION ACCESSORIES"); // Update this to match the default category
        setValue("");
        clearSuggestions();

    }, (error) => {
        console.error("Order creation error:", error);
        toast({
            title: "Error",
            description: error instanceof Error ? error.message : "Failed to create order",
            variant: "destructive",
        });
    });
    const { addresses } = useUserAddresses();

    // Initialize form with existing order data if in update mode
    const defaultValues = mode === 'update' && existingOrder ? {
        toAddress: {
            name: existingOrder.receiverDetails.name,
            country: existingOrder.receiverDetails.country,
            street1: existingOrder.receiverDetails.street1,
            street2: existingOrder.receiverDetails.street2 || "",
            city: existingOrder.receiverDetails.city,
            state: existingOrder.receiverDetails.state,
            zip: existingOrder.receiverDetails.zip,
            phone: existingOrder.receiverDetails.phone,
            email: existingOrder.receiverDetails.email,
        },
        fromAddressId: existingOrder.senderDetails.address.serviceId,
        shipments: {
            category: existingOrder.orderDetails.shipments.category,
            items: existingOrder.orderDetails.shipments.items || [],
            quantity: existingOrder.orderDetails.shipments.quantity,
            price: existingOrder.orderDetails.shipments.price,
            HSNCode: existingOrder.orderDetails.shipments.HSNCode,
            SKU: existingOrder.orderDetails.shipments.SKU,
            // weight: 0,
        },
        packageDimension: existingOrder.orderDetails.packageDimension,
        note: existingOrder.orderDetails.note
    } : {
        ...initialValues,
        fromAddressId: prefilledUser?.pickupAddress?.serviceId || (addresses && addresses.length > 0 ? addresses[0].serviceId : ""),
        shipments: {
            category: "FASHION ACCESSORIES",
            items: ["Ring"],
            quantity: 1,
            price: 2000,
            HSNCode: "71779000",
            SKU: "",
            // weight: 0,
        },
        packageDimension: {
            length: 10,
            width: 10,
            height: 5,
            weight: 100
        }
    };

    const form = useForm<CreateOrderPayload>({
        resolver: zodResolver(createOrderSchema),
        defaultValues,
        mode: "onChange",
    });
    const [selectedCategory, setSelectedCategory] = useState<string | null>(
        mode === 'update' ? existingOrder?.orderDetails.shipments.category || null : null
    );
    const [formKey, setFormKey] = useState(0);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { toast } = useToast();

    // Add this effect to debug form validation errors
    // useEffect(() => {
    //     console.log('Form errors:', form.formState.errors);
    //     console.log('Form is valid:', form.formState.isValid);
    //     console.log('Form is submitted:', form.formState.isSubmitted);
    //     console.log('Form is submitting:', form.formState.isSubmitting);
    //     console.log('Form values:', form.getValues());
    // }, [form.formState]);

    const onSubmit = async (data: CreateOrderPayload) => {
        // Prevent multiple submissions
        if (isSubmitting) return;

        setIsSubmitting(true);
        try {
            if (mode === 'update' && existingOrder) {
                // Compare the current address with the original address
                const hasAddressChanged = JSON.stringify({
                    name: data.toAddress.name,
                    street1: data.toAddress.street1,
                    street2: data.toAddress.street2,
                    city: data.toAddress.city,
                    state: data.toAddress.state,
                    zip: data.toAddress.zip,
                    country: data.toAddress.country,
                    phone: data.toAddress.phone,
                    email: data.toAddress.email
                }) !== JSON.stringify({
                    name: existingOrder.receiverDetails.name,
                    street1: existingOrder.receiverDetails.street1,
                    street2: existingOrder.receiverDetails.street2,
                    city: existingOrder.receiverDetails.city,
                    state: existingOrder.receiverDetails.state,
                    zip: existingOrder.receiverDetails.zip,
                    country: existingOrder.receiverDetails.country,
                    phone: existingOrder.receiverDetails.phone,
                    email: existingOrder.receiverDetails.email
                });

                const updatePayload: UpdateOrderPayload = {
                    // If address changed, include the new address details, otherwise use the existing serviceId
                    toAddress: hasAddressChanged ? {
                        name: data.toAddress.name,
                        street1: data.toAddress.street1,
                        street2: data.toAddress.street2,
                        city: data.toAddress.city,
                        state: data.toAddress.state,
                        zip: data.toAddress.zip,
                        country: data.toAddress.country,
                        phone: data.toAddress.phone,
                        email: data.toAddress.email
                    } : existingOrder.receiverDetails.serviceId,
                    fromAddressId: data.fromAddressId,
                    shipments: data.shipments,
                    packageDimension: data.packageDimension,
                    note: data.note
                };

                await orderApi.updateOrder(existingOrder.id, updatePayload);
                toast({
                    title: "Success",
                    description: "Order updated successfully",
                    variant: "success",
                });
                onSuccess?.();
            } else {

                // Get the fromAddressId from the form data, then from user's addresses if needed
                let fromAddressId = data.fromAddressId;
                // console.log('Initial fromAddressId from form:', fromAddressId);

                // If it's empty, try to get from prefilledUser
                if (!fromAddressId && prefilledUser?.pickupAddress?.serviceId) {
                    fromAddressId = prefilledUser.pickupAddress.serviceId;
                    // console.log('Using prefilledUser address:', fromAddressId);
                }

                // If still empty, try to get from addresses array
                if (!fromAddressId && addresses && addresses.length > 0) {
                    fromAddressId = addresses[0].serviceId;
                    // console.log('Using first address from addresses array:', fromAddressId);
                }

                // Force a fromAddressId even if all previous methods failed
                if (!fromAddressId && addresses && addresses.length > 0) {
                    // Last resort - use the first address ID directly
                    fromAddressId = addresses[0].serviceId;
                    // console.log('FORCE using first address:', fromAddressId);
                }

                // Log warning if we still don't have an address
                if (!fromAddressId) {
                    // console.warn('No fromAddressId available! Order creation may fail.');
                    toast({
                        title: "Error",
                        description: "No pickup address available. Please add an address first.",
                        variant: "destructive",
                    });
                    setIsSubmitting(false);
                    return; // Exit early to prevent API call with invalid data
                }

                // Create a completely new payload with all required default values
                const payload = {
                    toAddress: data.toAddress,
                    fromAddressId: fromAddressId,
                    shipments: {
                        category: "FASHION ACCESSORIES",
                        items: ["Ring"],
                        quantity: 1,
                        price: 2000,
                        HSNCode: "71779000",
                        SKU: "",
                        // weight: 0,
                    },
                    packageDimension: {
                        length: 10,
                        width: 10,
                        height: 5,
                        weight: 100
                    },
                    note: data.note,
                    userId: userId
                };

                // console.log('Submitting payload:', JSON.stringify(payload, null, 2));
                try {
                    const result = await createOrder(payload);
                    // console.log('Order creation result:', result);
                    toast({
                        title: "Success",
                        description: "Order created successfully",
                        variant: "primary",
                    });
                    onSuccess?.();
                } catch (error) {
                    console.error('Error from createOrder:', error);
                    throw error;
                }
            }
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to create order",
                variant: "destructive",
            });
            console.error('Error submitting form:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    interface Com {
        long_name: string;
        short_name: string;
        types: string[]
    }

    const {
        ready,
        value,
        suggestions: { status, data },
        setValue,
        clearSuggestions,
    } = usePlacesAutocomplete({
        debounce: 300,
    });

    const handleSelect = async (suggestion: any) => {
        try {
            setValue(suggestion.description, false);
            clearSuggestions();
            setShowSuggestions(false);
            const results = await getGeocode({ address: suggestion.description });
            const addressComponents = results[0].address_components;

            // Initialize variables
            let street1 = '';
            let city = '';
            let state = '';
            let zip = '';
            let country = '';

            // Find specific components
            const streetNumber = addressComponents.find(component =>
                component.types.includes('street_number')
            )?.short_name || '';

            const route = addressComponents.find(component =>
                component.types.includes('route')
            )?.short_name || '';

            // Build street1 (street_number + route.short_name)
            street1 = `${streetNumber} ${route}`.trim();

            // Get other address components
            addressComponents.forEach((component: Com) => {
                if (component.types.includes('locality')) {
                    city = component.long_name;
                }
                else if (component.types.includes('administrative_area_level_1')) {
                    state = component.short_name;
                }
                else if (component.types.includes('postal_code')) {
                    zip = component.long_name;
                }
                else if (component.types.includes('country')) {
                    country = component.short_name;
                }
            });

            // Update form - note that we're not setting street2
            form.reset({
                ...form.getValues(),
                toAddress: {
                    ...form.getValues().toAddress,
                    street1,
                    city,
                    state,
                    zip,
                    country,
                }
            });

        } catch (error) {
            console.error('Error in handleSelect:', error);
        }
    };

    // Add this effect to monitor form changes
    useEffect(() => {
        const subscription = form.watch((value) => {
        });
        return () => subscription.unsubscribe();
    }, [form]);

    // Add this query to fetch categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await adminApi.getCategory();
            return response || [];
        },
    });

    // Modified to get items for any category that has items
    const getItemsForCategory = (selectedCat: string | null) => {
        if (!selectedCat || !Array.isArray(categoriesData)) return [];

        const selectedCategory = categoriesData.find(cat => cat.category === selectedCat);

        // If category has items, map them to the required format
        if (selectedCategory?.items?.length) {
            return selectedCategory.items.map((item: any) => ({
                label: item,
                value: item
            }));
        }

        return [];
    };

    // Helper function to check if category has items
    const categoryHasItems = (selectedCat: string | null) => {
        if (!selectedCat || !Array.isArray(categoriesData)) return false;

        const category = categoriesData.find(cat => cat.category === selectedCat);
        return Boolean(category?.items?.length);
    };

    const [showAddressImport, setShowAddressImport] = useState(false);
    const [importedAddress, setImportedAddress] = useState('');

    const handleAddressImport = () => {
        if (!importedAddress) return;

        try {
            // First try Google Places Autocomplete if it's available
            if (window.google?.maps?.places) {
                const geocoder = new google.maps.Geocoder();
                geocoder.geocode({ address: importedAddress }, (results, status) => {
                    if (status === 'OK' && results?.[0]) {
                        const address = results[0];
                        const addressComponents = address.address_components;

                        let street1 = '', street2 = '', city = '', state = '', zip = '', country = '';

                        // Map Google's address components to our fields
                        addressComponents.forEach((component: any) => {
                            const type = component.types[0];
                            switch (type) {
                                case 'street_number':
                                    street1 = component.long_name + ' ';
                                    break;
                                case 'route':
                                    street1 += component.long_name;
                                    break;
                                case 'subpremise':
                                    street2 = component.long_name;
                                    break;
                                case 'locality':
                                    city = component.long_name;
                                    break;
                                case 'administrative_area_level_1':
                                    state = component.short_name;
                                    break;
                                case 'postal_code':
                                    zip = component.long_name;
                                    break;
                                case 'country':
                                    country = component.short_name;
                                    break;
                            }
                        });

                        // Update form
                        form.setValue('toAddress.street1', street1);
                        form.setValue('toAddress.street2', street2);
                        form.setValue('toAddress.city', city);
                        form.setValue('toAddress.state', state);
                        form.setValue('toAddress.zip', zip);
                        form.setValue('toAddress.country', country);

                        setImportedAddress('');
                        setShowAddressImport(false);

                        toast({
                            title: "Success",
                            description: "Address parsed successfully",
                            variant: "primary",
                        });
                    }
                });
            } else {
                // Fallback to basic parsing if Google Places is not available
                const lines = importedAddress
                    .split('\n')
                    .map(line => line.trim())
                    .filter(Boolean);

                if (lines.length < 2) {
                    throw new Error('Invalid address format');
                }

                form.setValue('toAddress.street1', lines[0]);
                if (lines.length > 2) {
                    form.setValue('toAddress.street2', lines[1]);
                }

                // Try to parse the last line
                const lastLine = lines[lines.length - 1];
                const parts = lastLine.split(',').map(p => p.trim());

                if (parts.length >= 2) {
                    form.setValue('toAddress.city', parts[0]);
                    const locationParts = parts[parts.length - 1].split(' ').filter(Boolean);
                    form.setValue('toAddress.state', locationParts[0] || '');
                    form.setValue('toAddress.zip', locationParts[1] || '');
                    form.setValue('toAddress.country', locationParts[2] || '');
                }
            }
        } catch (error) {
            console.error('Error parsing address:', error);
            toast({
                title: "Error",
                description: "Could not parse address. Please check the format.",
                variant: "destructive",
            });
        }
    };

    useEffect(() => {
        // Pre-fill pickup address if admin is creating order for a user
        if (prefilledUser?.pickupAddress) {
            form.setValue('fromAddressId', prefilledUser.pickupAddress.serviceId);
            // console.log('Set fromAddressId from prefilledUser:', prefilledUser.pickupAddress.serviceId);
        } else if (addresses && addresses.length > 0) {
            // If no prefilled address but user has addresses, use the first one
            form.setValue('fromAddressId', addresses[0].serviceId);
            // console.log('Set fromAddressId from addresses:', addresses[0].serviceId);
        }
    }, [prefilledUser, addresses, form]);

    // Add an effect to ensure fromAddressId is always set even if it wasn't set initially
    useEffect(() => {
        // Check if fromAddressId is empty after form initialization
        const currentFromAddressId = form.getValues('fromAddressId');
        if (!currentFromAddressId) {
            if (addresses && addresses.length > 0) {
                form.setValue('fromAddressId', addresses[0].serviceId);
                // console.log('Auto-setting fromAddressId:', addresses[0].serviceId);
            }
        }
    }, [addresses, form]);

    return (
        <>

            <Form {...form}>
                <form
                    onSubmit={(e) => {
                        // console.log("Form submission triggered");
                        // console.log("Form is valid:", form.formState.isValid);
                        // console.log("Form values:", form.getValues());
                        return form.handleSubmit(onSubmit, (errors) => {
                            // console.log('Form validation errors:', errors);

                            // Check if there's a fromAddressId error specifically
                            if (errors.fromAddressId) {
                                toast({
                                    title: "Missing Pickup Address",
                                    description: "No pickup address available, Please create a pickup address first.",
                                    variant: "destructive",
                                });
                            } else {
                                toast({
                                    title: "Validation Error",
                                    description: "Please check the form for errors",
                                    variant: "destructive",
                                });
                            }
                        })(e);
                    }}
                >
                    <div className="space-y-2 sm:space-y-4">
                        <div className=" p-4 xl:p-5 rounded-lg order-shadow bg-white">
                            <h3 className="text-lg sm:text-xl font-semibold mb-4 text-grayScale-800">
                                Customer Details
                            </h3>
                            <div className="mb-4">
                                <button
                                    type="button"
                                    className="text-blue-600 hover:text-blue-800 text-sm"
                                    onClick={() => setShowAddressImport(!showAddressImport)}
                                >
                                    {showAddressImport ? '- Hide Address Import' : '+ Import Address'}
                                </button>

                                {showAddressImport && (
                                    <div className="mt-2 space-y-2">
                                        <Textarea
                                            placeholder="Paste full address here... (e.g., 123 Main St, Apt 4B, New York, NY 10001, USA)"
                                            value={importedAddress}
                                            onChange={(e) => setImportedAddress(e.target.value)}
                                            className="min-h-[100px]"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleAddressImport}
                                        >
                                            Parse Address
                                        </Button>
                                    </div>
                                )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                                <FormField
                                    control={form.control}
                                    name="toAddress.name"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-3">
                                            <FormLabel>Customer Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Name" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.country"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-3">
                                            <CountrySelect
                                                label="Country"
                                                value={field.value}
                                                onChange={(value) => {
                                                    field.onChange(value);
                                                    // Clear address fields if in update mode and country changes
                                                    if (value !== existingOrder?.receiverDetails.country) {
                                                        form.setValue('toAddress.street1', '');
                                                        form.setValue('toAddress.street2', '');
                                                        form.setValue('toAddress.city', '');
                                                        form.setValue('toAddress.state', '');
                                                        form.setValue('toAddress.zip', '');
                                                    }
                                                }}
                                                error={form.formState.errors.toAddress?.country?.message}
                                            />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.street1"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-3 relative">
                                            <FormLabel>Street line 1</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Input
                                                        {...field}
                                                        disabled={!ready}
                                                        value={field.value}
                                                        onChange={(e) => {
                                                            setValue(e.target.value);
                                                            field.onChange(e.target.value);
                                                        }}
                                                        placeholder="Street line 1"
                                                        onFocus={() => setShowSuggestions(true)} // Show suggestions dropdown when focused
                                                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} // Hide suggestions 
                                                    />
                                                    {status === "OK" && showSuggestions && (
                                                        <div className="absolute z-10 w-full bg-white shadow-lg rounded-b-lg">
                                                            {data.map((suggestion) => (
                                                                <div
                                                                    key={suggestion.place_id}
                                                                    className="p-2 cursor-pointer hover:bg-gray-100"
                                                                    onClick={() => handleSelect(suggestion)}
                                                                >
                                                                    {suggestion.description}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.street2"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-3">
                                            <FormLabel>Street line 2</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Street line 2" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.city"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-2">
                                            <FormLabel>City</FormLabel>
                                            <FormControl>
                                                <Input placeholder="City" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.state"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-2">
                                            <FormLabel>State</FormLabel>
                                            <FormControl>
                                                <Input placeholder="State" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.zip"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-2">
                                            <FormLabel>Zip</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Zip" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.phone"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-3">
                                            <FormLabel>Mobile No.</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Mobile No." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="toAddress.email"
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-3">
                                            <FormLabel>Email</FormLabel>
                                            <FormControl>
                                                <Input type="email" placeholder="Email" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="note"  // Changed from toAddress.notes to note
                                    render={({ field }) => (
                                        <FormItem className="col-span-1 sm:col-span-6">
                                            <FormLabel>Add Note</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Add Note" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>
                    </div>



                    <div className="flex justify-end py-4 pr-4 sm:pt-4">
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {mode === 'update' ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                mode === 'update' ? 'Update Order' : 'Create Order'
                            )}
                        </Button>
                    </div>
                </form>
            </Form>
        </>
    );
};

export default QuickOrderForm;
