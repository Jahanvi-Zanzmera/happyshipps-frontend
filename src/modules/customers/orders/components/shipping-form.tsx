/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { ShipmentDetails, ShippingRate } from "@/api/orders/shipment/types";
import { Order } from "@/api/orders/types";
import Loader from "@/components/composed/loader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES, SHIPPING_SERVICE_WEIGHT_LIMITS } from "@/constants/orders/options";
import Image from "next/image";
import { useState } from "react";
import {
    SelectShippingServicePayload,
    useSelectShippingService,
} from "../hooks/use-select-shipment-service";
import { useShippingServices } from "../hooks/use-shipping-services";
import { orderApi } from "@/api/orders";
import { CheckCircle } from "lucide-react";

interface ShippingFormProps {
    order: Order;
    onSuccess?: (payload: ShipmentDetails) => void;
}

const ShippingRateCard: React.FC<{
    rate: ShippingRate;
    onChange: (
        payload: Pick<SelectShippingServicePayload, "rateId" | "service">
    ) => void;
    value?: SelectShippingServicePayload;
    isSelected: boolean;
    onCheckboxChange: (rateId: string, isChecked: boolean, service: string, signatureRate: string) => void;
}> = ({ rate, value, onChange, isSelected, onCheckboxChange }) => {

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onCheckboxChange(rate.id, event.target.checked, rate.service, rate.signatureRate);
    };


    return (
        <Card
            className={`cursor-pointer hover:shadow-md transition-shadow ${value?.rateId === rate.id ? "ring-2 ring-primary" : ""
                }`}
            onClick={() =>
                onChange({
                    rateId: rate.id,
                    service:
                        rate.provider as SelectShippingServicePayload["service"],
                })
            }
        >
            <CardHeader className="p-4 pb-1">
                <CardTitle className="text-sm">
                    <div className="flex items-center gap-2">
                        <div>
                            <Image
                                src={rate.imageUrl ||
                                    (rate.provider.toLowerCase() === 'aramex'
                                        ? "/assets/images/aramex-logo.png"
                                        : "/assets/images/USPS.png")
                                }
                                alt={`${rate.provider} Logo`}
                                width={40}
                                height={40}
                            />
                            {/* <Image
                                src={rate.provider.toLowerCase() === 'aramex'
                                    ? "/assets/images/aramex-logo.png"
                                    : "/assets/images/USPS.png"}
                                alt={`${rate.provider} Logo`}
                                width={40}
                                height={40}
                            /> */}
                        </div>
                        <div className="flex flex-col">
                            <div>{rate.provider}</div>
                            <div className="text-muted-foreground">
                                {rate.service}
                            </div>
                        </div>
                    </div>
                    <Separator className="mt-2" />
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <div>
                    <div>
                        <span>₹</span>
                        <span>{rate.rate}</span>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="text-sm p-4 pt-0 text-muted-foreground">
                <div>
                    Est. delivery time:{" "}
                    {rate.estimatedDays ? `${rate.estimatedDays} days` : "N/A"}
                    {parseFloat(rate.signatureRate) > 0 && (
                        <div className="mt-2 flex items-center">
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => handleChange(e)}
                                className="mr-2"
                            />
                            <span>Signature Service ₹{rate.signatureRate}</span>
                        </div>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
};

const ShippingForm: React.FC<ShippingFormProps> = ({ order, onSuccess }) => {
    const {
        data: shippingServices,
        isLoading,
        error,
    } = useShippingServices(order.id, {
        toAddress: order.receiverDetails.serviceId,
        fromAddress: order.senderDetails.address.serviceId,
        parcel: {
            weight: order.orderDetails.packageDimension.weight,
            length: order.orderDetails.packageDimension.length,
            width: order.orderDetails.packageDimension.width,
            height: order.orderDetails.packageDimension.height,
        },
    });

    const { selectShippingService, isLoading: isSelectingShippingService } =
        useSelectShippingService(order.id, onSuccess);

    const [selectedCard, setSelectedCard] =
        useState<SelectShippingServicePayload>();

    const [isExceedLimit, setIsExceedLimit] = useState<boolean>(false)

    const [signatureService, setSignatureService] = useState<{ rateId: string; isChecked: boolean; signatureRate: string, service: string } | null>(null);

    const handleCheckboxChange = (rateId: string, isChecked: boolean, service: string, signatureRate: string) => {
        setSignatureService(isChecked ? { rateId, isChecked, signatureRate, service } : null);
    };

    const handleCardSelection = ({
        rateId,
        service
    }: SelectShippingServicePayload) => {
        setSignatureService({ rateId, service, isChecked: false, signatureRate: '' });
        setSelectedCard({ rateId, service, isSignature: false });

        const weightInGrams = order.orderDetails.packageDimension.weight * 1000;

        if (service === 'Aramex Express') {
            setIsExceedLimit(weightInGrams >= 500000);
        } else {
            setIsExceedLimit(weightInGrams > 100000);
        }
    };

    const handleWeightDiscrepancy = async (orderId: string) => {
        try {
            const payload = {
                appliedWeight: order.orderDetails.packageDimension.weight,
                dimension: {
                    length: order.orderDetails.packageDimension.length,
                    width: order.orderDetails.packageDimension.width,
                    height: order.orderDetails.packageDimension.height,
                }
            };

            const response = await orderApi.createWeightDiscrepancy(orderId, payload);

            // if (response.success) {
            //     console.log('Weight discrepancy created:', response.data);
            // }
        } catch (error) {
            console.error('Error creating weight discrepancy:', error);
        }
    };

    const handleConfirmSelection = async () => {
        if (selectedCard) {
            const response = await selectShippingService({ ...selectedCard, isSignature: signatureService?.isChecked || false });

            // Create weight discrepancy only if weight exceeds limits
            if (selectedCard.service === 'Aramex Express' && order.orderDetails.billableWeight > 500) {
                await handleWeightDiscrepancy(order.id);
            } else if (order.orderDetails.billableWeight > 100) {
                await handleWeightDiscrepancy(order.id);
            }
        }
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="h-full">
                <CardContent className="p-6 text-sm">
                    <div className="">
                        <div className="grid gap-3">
                            <div className="font-semibold">Order Details</div>
                            <ul className="grid gap-3">
                                <li className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Category
                                    </span>
                                    <span>
                                        {
                                            CATEGORIES.find(
                                                (category) =>
                                                    category.value ===
                                                    order.orderDetails.shipments
                                                        .category
                                            )?.label
                                        }
                                    </span>
                                </li>
                                <li className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Item
                                    </span>
                                    {order.orderDetails.shipments.items
                                        ?.length ? (
                                        <span>
                                            {order.orderDetails.shipments.items?.join(", ")}
                                        </span>
                                    ) : (
                                        <span>
                                            {order.orderDetails.shipments.category.charAt(0).toUpperCase() +
                                                order.orderDetails.shipments.category.slice(1).toLowerCase()}
                                        </span>
                                    )}
                                </li>
                            </ul>
                            <Separator />
                            <ul className="grid gap-3">
                                <li className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Length
                                    </span>
                                    <span>
                                        {
                                            order.orderDetails.packageDimension
                                                .length
                                        }{" "}
                                        CM
                                    </span>
                                </li>
                                <li className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Width
                                    </span>
                                    <span>
                                        {
                                            order.orderDetails.packageDimension
                                                .width
                                        }{" "}
                                        CM
                                    </span>
                                </li>
                                <li className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Height
                                    </span>
                                    <span>
                                        {
                                            order.orderDetails.packageDimension
                                                .height
                                        }{" "}
                                        CM
                                    </span>
                                </li>
                                <li className="flex items-center justify-between font-semibold">
                                    <span className="text-muted-foreground">
                                        Weight
                                    </span>
                                    <span>
                                        {
                                            order.orderDetails.packageDimension
                                                .weight
                                        }{" "}
                                        G
                                    </span>
                                </li>
                                <li className="flex items-center justify-between font-semibold">
                                    <span className="text-muted-foreground">
                                        Dimensional weight
                                    </span>
                                    <span>
                                        {
                                            Math.round(
                                                (order.orderDetails.packageDimension.length *
                                                    order.orderDetails.packageDimension.height *
                                                    order.orderDetails.packageDimension.width) /
                                                5000 * 1000
                                            )
                                        }{" "}
                                        G
                                    </span>
                                </li>
                                <li className="flex items-center justify-between font-semibold">
                                    <span className="text-muted-foreground">
                                        Billable weight
                                    </span>
                                    <span>
                                        {
                                            order.orderDetails.billableWeight
                                        }{" "}
                                        G
                                    </span>
                                </li>
                            </ul>
                        </div>
                        <Separator className="my-2" />
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-3">
                                <div className="font-semibold">
                                    Shipping Information
                                </div>
                                <address className="grid gap-0.5 not-italic text-muted-foreground">
                                    <span>{order.receiverDetails.name}</span>
                                    <span>{order.receiverDetails.street1}</span>
                                    <span>{order.receiverDetails.street2}</span>
                                    <span>
                                        {order.receiverDetails.city},{" "}
                                        {order.receiverDetails.state}{" "}
                                        {order.receiverDetails.zip}{" "}
                                        {order.receiverDetails.country}
                                    </span>
                                </address>
                            </div>
                        </div>
                        <Separator className="my-2" />
                        <div className="grid gap-3">
                            <div className="font-semibold">
                                Customer Information
                            </div>
                            <dl className="grid gap-3">
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">
                                        Customer
                                    </dt>
                                    <dd>{order.receiverDetails.name}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">
                                        Email
                                    </dt>
                                    <dd>
                                        <a href="mailto:">
                                            {order.receiverDetails.email}
                                        </a>
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">
                                        Phone
                                    </dt>
                                    <dd>
                                        <a href="tel:">
                                            {order.receiverDetails.phone}
                                        </a>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <div className="flex flex-col gap-4 space-between">
                <Card className="max-h-[65vh] overflow-y-auto">
                    <CardHeader>
                        <CardTitle className="text-sm">
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6">
                        {isLoading && <Loader className="h-96" />}
                        {error && (
                            <Alert variant={"destructive"}>
                                <AlertTitle>
                                    Failed to load shipping services
                                </AlertTitle>
                                <AlertDescription>
                                    {error.message}
                                </AlertDescription>
                            </Alert>
                        )}
                        {shippingServices && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto p-1 relative">
                                {shippingServices
                                    ?.sort((a, b) => {
                                        // Put USPS Ground Advantage first
                                        if (a.service === "Ground Advantage" && b.service === "Priority Mail") return -1;
                                        if (a.service === "Priority Mail" && b.service === "Ground Advantage") return 1;
                                        // For all other cases, maintain original order
                                        return 0;
                                    })
                                    .map((rate) => (
                                        <ShippingRateCard
                                            key={rate.id}
                                            rate={rate}
                                            onChange={handleCardSelection}
                                            value={selectedCard}
                                            isSelected={signatureService?.rateId === rate.id && signatureService.isChecked}
                                            onCheckboxChange={handleCheckboxChange}
                                        />
                                    ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
                <div className="bottom-7">
                    <Button
                        disabled={!selectedCard || isSelectingShippingService}
                        onClick={handleConfirmSelection}
                        className="w-full"
                    >
                        Confirm Selection
                    </Button>
                    <div className="my-2">
                        {signatureService && signatureService.isChecked && (
                            <Alert variant={'success'} className="bg-green-50 border-green-200">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <AlertTitle className="text-green-800">Additional Signature Service Fee</AlertTitle>
                                <AlertDescription className="text-green-700">
                                    An additional fee of ₹{signatureService.signatureRate} will be applied for the signature service.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                    <div className="my-2">
                        {isExceedLimit && (
                            <Alert variant={"destructive"}>
                                <AlertTitle>
                                    Weight Discrepancy
                                </AlertTitle>
                                <AlertDescription>
                                    Your package weight exceeds the maximum weight allowed for this service
                                    Additional charges may apply due to the excess weight.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShippingForm;
