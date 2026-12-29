/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { RateCalculatorPayload, rateCalculatorSchema } from "@/api/tools/types";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { ReloadIcon } from "@radix-ui/react-icons";
import { NextPage } from "next";
import { useForm } from "react-hook-form";
import { useRateCalculator } from "../hooks/use-rate-calculator";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";

const RateCalculatorPage: NextPage = () => {
    const { calculateRate, isLoading, data } = useRateCalculator();

    const handleSubmit = (data: RateCalculatorPayload) => {
        calculateRate(data);
    };

    const form = useForm<RateCalculatorPayload>({
        resolver: zodResolver(rateCalculatorSchema),
    });

    // Fetch categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: () => adminApi.getCategory(),
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle>Rate Calculator</CardTitle>
                <CardDescription>
                    Used to calculate service rate based on the destination
                    address.
                </CardDescription>
            </CardHeader>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(handleSubmit)}
                    className="grid gap-4"
                >
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            <FormField
                                control={form.control}
                                name="country"
                                render={({ field }) => (
                                    <FormItem className="col-span-1 sm:col-span-2">
                                        <CountrySelect
                                            label="Select Country"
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
                            <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem className="col-span-1 sm:col-span-2">
                                        <FormLabel>Category</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select category" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {categoriesData?.map((category: any) => (
                                                    <SelectItem
                                                        key={category.id}
                                                        value={category.id}
                                                    >
                                                        {category.category}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="packageDimension.length"
                                render={({ field }) => (
                                    <FormItem className="col-span-1">
                                        <FormLabel>Length (cm)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="Length"
                                                {...field}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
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
                                                type="number"
                                                placeholder="Width"
                                                {...field}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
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
                                        <FormLabel>Heigh (cm)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="Height"
                                                {...field}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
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
                                                type="number"
                                                placeholder="E.G. 100"
                                                {...field}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                {isLoading &&
                    [1, 2, 3].map((index) => (
                        <Card key={index} className="rounded-none">
                            <CardHeader className="pb-2">
                                <CardDescription>
                                    <Skeleton className="h-4" />
                                </CardDescription>
                                <CardTitle className="text-4xl">
                                    <Skeleton className="h-9" />
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xs text-muted-foreground">
                                    <Skeleton className="h-4" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                {data?.length &&
                    data?.map((rate) => (
                        <Card key={rate.id} className="rounded-none">
                            <CardHeader className="pb-2">
                                <CardDescription>
                                    {rate.service}
                                </CardDescription>
                                <CardTitle className="text-4xl">
                                    {rate.rate}{" "}
                                    <span className="text-xs text-muted-foreground">
                                        {rate.currency}
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xs text-muted-foreground">
                                    Delivery in {rate.estimatedDays} days
                                </div>
                            </CardContent>
                        </Card>
                    ))}
            </div>
        </Card>
    );
};

export default RateCalculatorPage;
