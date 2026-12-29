"use client";

import { PincodeServiceabilityPayload } from "@/api/tools/types";
import CountrySelect from "@/components/composed/select/country-select/country-select";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Form, FormField, FormItem } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ReloadIcon } from "@radix-ui/react-icons";
import { NextPage } from "next";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { usePincodeServiceability } from "../hooks/use-pincode-service-availability";

const schema = z.object({
    country: z.string().min(1, "Country is required").default(""),
});

export type Payload = z.infer<typeof schema>;

const ServiceAvailabilityPage: NextPage = () => {
    const { checkServiceability, isLoading } = usePincodeServiceability();

    const onSubmit = (data: PincodeServiceabilityPayload) => {
        checkServiceability(data);
    };

    const form = useForm<PincodeServiceabilityPayload>({
        resolver: zodResolver(schema),
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle>Check Pincode Serviceability</CardTitle>
                <CardDescription>
                    Used to identify service availability for your pincode.
                </CardDescription>
            </CardHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4">
                            <FormField
                                control={form.control}
                                name="country"
                                render={({ field }) => (
                                    <FormItem className="col-span-1">
                                        <CountrySelect
                                            label="Select Destination Country"
                                            value={field.value}
                                            onChange={field.onChange}
                                            error={
                                                form.formState.errors?.country
                                                    ?.message
                                            }
                                        />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-center items-center border-t px-6 py-4">
                        <Button className="w-3/4" disabled={isLoading}>
                            {isLoading && (
                                <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Submit
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>
    );
};

export default ServiceAvailabilityPage;
