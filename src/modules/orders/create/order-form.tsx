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
import { SenderDetails } from "@/api/orders/types";
import { Loader2 } from "lucide-react";

interface OrderFormProps {
  mode?: 'create' | 'update';
  existingOrder?: Order;
  prefilledUser?: DetailedUser | SenderDetails;
  userId?: string;
  onSuccess?: () => void;
}

const OrderForm = ({ mode = 'create', existingOrder, prefilledUser, userId, onSuccess }: OrderFormProps) => {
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
      fromAddressId: "",
      shipments: {
        category: "",
        items: [],
        quantity: 0,
        price: 0,
        HSNCode: "",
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

    // Explicitly reset these fields and state
    setSelectedCategory(null);
    setValue("");
    clearSuggestions();

  });
  const { addresses } = useUserAddresses();
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    },
    packageDimension: existingOrder.orderDetails.packageDimension,
    note: existingOrder.orderDetails.note
  } : {
    ...initialValues,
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

  const { toast } = useToast();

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
          note: data.note,
          userId: userId
        };

        await orderApi.updateOrder(existingOrder.id, updatePayload);
        toast({
          title: "Success",
          description: "Order updated successfully",
          variant: "success",
        });
        onSuccess?.();
      } else {
        // Include userId in the payload if prefilledUser exists
        const payload = prefilledUser
          ? { ...data, userId: userId }
          : data;

        await createOrder(payload);
        toast({
          title: "Success",
          description: "Order created successfully",
          variant: "primary",
        });
        onSuccess?.();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create order",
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
    if (prefilledUser && ('pickupAddress' in prefilledUser ? prefilledUser.pickupAddress : prefilledUser.address?.serviceId)) {
      form.setValue('fromAddressId', 'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceId : prefilledUser.address.serviceId);
    }
  }, [prefilledUser, form]);

  return (
    <>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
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

          <div className=" p-4 xl:p-5 rounded-lg order-shadow bg-white">
            <h3 className="text-lg sm:text-xl font-semibold mb-4 text-grayScale-800">
              Shipper Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
              <FormField
                key={formKey}
                control={form.control}
                name="fromAddressId"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-3">
                    <FormLabel>From Address</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select an address" />
                        </SelectTrigger>
                        <SelectContent>
                          {prefilledUser ? (
                            ('pickupAddress' in prefilledUser ? prefilledUser.pickupAddress : prefilledUser.address?.serviceId) ? (
                              <SelectItem
                                key={'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.id : prefilledUser.address.id}
                                value={'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceId : prefilledUser.address.serviceId}
                              >
                                {`${'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceData.name : prefilledUser.address.name} | ${'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceData.street1 : prefilledUser.address.street1}, ${'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceData.city : prefilledUser.address.city}, ${'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceData.state : prefilledUser.address.state}, ${'pickupAddress' in prefilledUser ? prefilledUser.pickupAddress.serviceData.zip : prefilledUser.address.zip}`}
                              </SelectItem>
                            ) : (
                              <SelectItem value="no_address" disabled>
                                No pickup address available
                              </SelectItem>
                            )
                          ) : (
                            addresses.map((address) => (
                              <SelectItem
                                key={address.id}
                                value={address.serviceId}
                              >
                                {`${address.serviceData.name} | ${address.serviceData.street1}, ${address.serviceData.city}, ${address.serviceData.state}, ${address.serviceData.zip}`}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="col-span-1 sm:col-span-3 flex items-end">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full border-dashed">
                      <PlusCircledIcon className="mr-2 h-4 w-4" />
                      Add Address
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-md w-[90%] sm:w-full overflow-y-auto max-h-[90vh] sm:max-h-auto">
                    <DialogHeader>
                      <DialogTitle className="text-lg font-bold">
                        Address Details
                      </DialogTitle>
                      <DialogDescription>
                        Add a new pickup address
                      </DialogDescription>
                    </DialogHeader>
                    <div>
                      <AddressForm
                        onSubmit={(address) => {
                          form.setValue("fromAddressId", address._id);
                        }}
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <FormField
                control={form.control}
                name="shipments.category"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-3">
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedCategory(value);
                          form.setValue("shipments.items", []);

                          if (Array.isArray(categoriesData)) {
                            const category = categoriesData.find(cat => cat.category === value);
                            if (category?.HSNCode) {
                              form.setValue("shipments.HSNCode", category.HSNCode);
                            } else {
                              form.setValue("shipments.HSNCode", "");
                            }
                          }
                        }}
                        value={field.value || ""}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.isArray(categoriesData) && categoriesData.map((cat) => (
                            <SelectItem
                              key={cat.category}
                              value={cat.category}
                            >
                              {cat.category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shipments.items"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-3">
                    <FormLabel>Items</FormLabel>
                    <FormControl>
                      <MultiSelect
                        items={getItemsForCategory(selectedCategory)}
                        selected={getItemsForCategory(selectedCategory).filter((item: any) =>
                          field.value?.includes(item.value)
                        )}
                        onChange={(items: Item[]) =>
                          field.onChange(items.map((item) => item.value))
                        }
                        placeholder={
                          selectedCategory
                            ? categoryHasItems(selectedCategory)
                              ? "Select items"
                              : "No items available for this category"
                            : "Select a category first"
                        }
                        disabled={!categoryHasItems(selectedCategory)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shipments.quantity"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-2">
                    <FormLabel>QTY</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="QTY"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          field.onChange(Number(value));
                        }}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shipments.price"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-2">
                    <FormLabel>Item Value</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Item Value"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          field.onChange(Number(value));
                        }}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shipments.HSNCode"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-2">
                    <FormLabel>HSN Code</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="HSN Code"
                        {...field}
                        disabled={true}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shipments.SKU"
                render={({ field }) => (
                  <FormItem className="col-span-1 sm:col-span-3">
                    <FormLabel>SKU</FormLabel>
                    <FormControl>
                      <Input placeholder="SKU" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div className="mb-4 sm:mb-8 p-4 xl:p-5 rounded-lg order-shadow bg-white">
            <h3 className="text-lg sm:text-xl font-semibold mb-4 text-grayScale-800">
              Package Dimensions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="packageDimension.length"
                render={({ field }) => (
                  <FormItem className="col-span-1">
                    <FormLabel>Length (cm)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Length (cm)"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          field.onChange(Number(value));
                        }}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="packageDimension.width"
                render={({ field }) => (
                  <FormItem className="col-span-1">
                    <FormLabel>Width (cm)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Width (cm)"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          field.onChange(Number(value));
                        }}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="packageDimension.height"
                render={({ field }) => (
                  <FormItem className="col-span-1">
                    <FormLabel>Height (cm)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Height (cm)"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          field.onChange(Number(value));
                        }}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="packageDimension.weight"
                render={({ field }) => (
                  <FormItem className="col-span-1">
                    <FormLabel>Weight (g)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Weight (g)"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          field.onChange(Number(value));
                        }}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex justify-end py-4 pr-4 sm:pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {mode === 'update' && existingOrder ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                mode === 'update' && existingOrder ? 'Update Order' : 'Create Order'
              )}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default OrderForm;
