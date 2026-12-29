import { Button } from "@/components/ui/button";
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
    AddressInput,
    AddressResponse,
    useCreateUserAddress,
} from "@/modules/customers/orders/hooks/use-create-user-address";
import { createAddressSchema } from "@/modules/customers/orders/schemas/create-address-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { isEqual } from "lodash";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

type Props = {
    addressId?: string;
    onSubmit?: (address: AddressResponse) => void;
    open?: boolean;
    setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
};

const AddressForm = ({ setOpen, addressId, onSubmit }: Props) => {
    const { createAddress, isLoading, createdAddress, initialValues } =
        useCreateUserAddress(addressId, () => {
            form.reset({
                address: {
                    name: "",
                    country: "",
                    street1: "",
                    street2: "",
                    city: "",
                    state: "",
                    zip: "",
                    phone: "",
                },
            });
            setOpen && setOpen(false);
        });

    const form = useForm<AddressInput>({
        resolver: zodResolver(createAddressSchema),
        defaultValues: {
            address: initialValues.address,
            addressType: "PICKUP",
            verify: false,
        },
    });

    const handleCreateAddress = (input: AddressInput) => {
        createAddress({ ...input, verify: true, addressType: "PICKUP" });
        if (createdAddress && onSubmit) {
            onSubmit(createdAddress);
        }
    };

    useEffect(() => {
        if (
            initialValues.address &&
            !isEqual(
                initialValues.address,
                form.formState.defaultValues?.address
            )
        ) {
            form.reset({
                address: initialValues.address,
                addressType: "PICKUP",
                verify: false,
            });
        }
    }, [initialValues, form]);

    return (
        <Form {...form}>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    form.handleSubmit((value) => handleCreateAddress(value))(e);
                }}
                className="space-y-4 overflow-auto"
            >
                <div className="space-y-4">
                    <div className="lg:p-1 p-4 rounded-lg order-shadow bg-white">
                        <div className="grid grid-cols-1 gap-2">
                            <FormField
                                control={form.control}
                                name="address.name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Name"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.company"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Company</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Company"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="address.street1"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Street line 1</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Street line 1"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.street2"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Street line 2</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Street line 2"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.city"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>City</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="City"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.state"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>State</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="State"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.zip"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>ZIP code</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="ZIP code"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.country"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Country</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a country" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="IN">India</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Phone"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end pr-4 md:pr-1 max-md:pb-2">
                        <Button type="submit" disabled={isLoading}>
                            {addressId ? "Edit Address" : "Create Address"}
                        </Button>
                    </div>
                </div>
            </form>
        </Form>
    );
};

export default AddressForm;
