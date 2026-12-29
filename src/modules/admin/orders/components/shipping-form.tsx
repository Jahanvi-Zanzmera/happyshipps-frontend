/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { ShippingRate } from "@/api/orders/shipment/types";
import Loader from "@/components/composed/loader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DialogClose } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { CATEGORIES } from "@/constants/orders/options";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  SelectShippingServicePayload,
  useSelectShippingService,
} from "../hooks/use-select-shipment-service";
import { useShippingServices } from "../hooks/use-shipping-services";
import axios from "@/lib/axios";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ShippingForm({ order }: { order: any }) {
  const {
    data: shippingServices,
    isLoading,
    error,
  } = useShippingServices(order?.orderDetails.orderId || "", {
    toAddress: order?.receiverDetails?.serviceId || "",
    fromAddress: '',
    parcel: {
      weight: order.orderDetails.packageDimension.weight,
      length: order.orderDetails.packageDimension.length,
      width: order.orderDetails.packageDimension.width,
      height: order.orderDetails.packageDimension.height,
    },
  });

  const [selectedCard, setSelectedCard] = useState<
    SelectShippingServicePayload & { carrier?: string; service?: string }
  >();

  const { selectShippingService, isLoading: isSelectingShippingService } =
    useSelectShippingService(order?.orderDetails.orderId || '', async (data) => {
      // await axios.post(`/admin/order/${data.id}/buy`, {
      //   carrier: selectedCard?.carrier,
      //   service: selectedCard?.service,
      // });
    });

  const handleCardSelection = ({
    orderId,
    rateId,
    carrier,
    service,
  }: SelectShippingServicePayload & { carrier: string; service: string }) => {
    setSelectedCard({ orderId, rateId, carrier, service });
  };

  const mapEasyPostService = (service: string, provider: string) => {
    // Map for service names regardless of provider
    const serviceMap: { [key: string]: string } = {
      'First': 'First-Class Mail',
      'Priority': 'Priority Mail',
      'GroundAdvantage': 'Ground Advantage'
    };

    return serviceMap[service] || service;
  };

  useEffect(() => {
    if (shippingServices && order?.orderDetails?.shippingRate?.selectedRate?.rate?.service) {
      const selectedService = order.orderDetails.shippingRate.selectedRate.rate.service;

      for (const key in shippingServices) {
        const shippingService = shippingServices[key as keyof typeof shippingServices];
        const matchingRate = shippingService.find(item => {
          // Map easypost service names to standard format for comparison
          const mappedItemService = mapEasyPostService(item.service, key);
          return mappedItemService === selectedService;
        });

        if (matchingRate) {
          setSelectedCard({
            rateId: matchingRate.id,
            orderId: order.orderDetails.orderId,
            carrier: matchingRate.provider,
            service: matchingRate.service
          });
          break;
        }
      }
    }
  }, [shippingServices, order]);

  const handleConfirmSelection = () => {
    if (selectedCard) {
      selectShippingService(selectedCard);
    }
  };

  const renderShippingCard = (rate: ShippingRate) => {
    const allowedServices = ["Priority Mail", "Ground Advantage", "First-Class Mail", 'First', 'Priority', 'GroundAdvantage'];

    if (!allowedServices.includes(rate.service)) {
      return null; // Skip rendering if the service is not in the allowed list
    }

    return (
      <div key={rate.id} className="relative">
        <Card
          className={`cursor-pointer hover:shadow-md transition-shadow ${selectedCard?.rateId === rate.id ? "ring-2 ring-primary" : ""
            }`}
          onClick={() =>
            handleCardSelection({
              rateId: rate.id,
              orderId: order?.orderDetails.orderId || '',
              carrier: rate.provider,
              service: rate.service,
            })
          }
        >
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-sm">
              <div className="flex items-center gap-2">
                <div>
                  <Image
                    src="/assets/images/USPS.png"
                    alt={`${rate.provider} Logo`}
                    width={40}
                    height={40}
                  />
                </div>
                <div className="flex flex-col">
                  <div>{rate.provider}</div>
                  <div className="text-muted-foreground">
                    {mapEasyPostService(rate.service, rate.provider)}
                  </div>
                </div>
              </div>
              <Separator className="mt-2" />
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div>
              <div>
                <span> $</span>
                <span>{rate.rate}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="text-sm p-4 pt-0 text-muted-foreground">
            Est. delivery time:{" "}
            {rate.estimatedDays ? `${rate.estimatedDays} days` : "N/A"}
          </CardFooter>
        </Card>
      </div>
    );
  };

  console.log('shippingServices :>> ', shippingServices);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Card className="h-full">
        <CardContent className="p-6 text-sm">
          <div className="">
            <div className="grid gap-3">
              <div className="font-semibold">Order Details</div>
              <ul className="grid gap-3">
                <li className="flex items-center justify-between">
                  <span className="text-muted-foreground">Category</span>
                  <span>
                    {
                      CATEGORIES.find(
                        (category) =>
                          category.value ===
                          order.orderDetails.shipments.category
                      )?.label
                    }
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-muted-foreground">Item</span>
                  {order.orderDetails.shipments.items?.length ? (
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
                  <span className="text-muted-foreground">Length</span>
                  <span>{order.orderDetails.packageDimension.length} CM</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-muted-foreground">Width</span>
                  <span>{order.orderDetails.packageDimension.width} CM</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-muted-foreground">Height</span>
                  <span>{order.orderDetails.packageDimension.height} CM</span>
                </li>
                <li className="flex items-center justify-between font-semibold">
                  <span className="text-muted-foreground">Weight</span>
                  <span>
                    {order.orderDetails.packageDimension.weight} G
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
                <div className="font-semibold">Shipping Information</div>
                <address className="grid gap-0.5 not-italic text-muted-foreground">
                  <span>{order?.receiverDetails?.name}</span>
                  <span>{order?.receiverDetails?.street1}</span>
                  <span>{order?.receiverDetails?.street2}</span>
                  <span>
                    {order?.receiverDetails?.city}, {order?.receiverDetails?.state}{" "}
                    {order?.receiverDetails?.zip}{" "}
                    {order?.receiverDetails?.country}
                  </span>
                </address>
              </div>
            </div>
            <Separator className="my-2" />
            <div className="grid gap-3">
              <div className="font-semibold">Customer Information</div>
              <dl className="grid gap-3">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Customer</dt>
                  <dd>{order?.receiverDetails?.name}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd>
                    <a href="mailto:">{order?.receiverDetails?.email}</a>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>
                    <a href="tel:">{order?.receiverDetails?.phone}</a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-col gap-4">
        {order.orderDetails.serviceName === "USPS" ? (
          <>
            <Card className="max-h-[65vh] overflow-y-auto">
              <CardHeader>
                <CardTitle className="text-sm">Shipping Services</CardTitle>
                {order?.orderDetails?.shippingRate?.selectedRate?.service && (
                  <div className="text-sm text-muted-foreground mt-1">
                    Selected Service: {order.orderDetails.shippingRate.selectedRate.service}
                  </div>
                )}
              </CardHeader>

              <CardContent>
                {isLoading && <Loader className="h-96" />}
                {error && <p>Error loading shipping services: {error.message}</p>}
                {shippingServices && (
                  <div className="gap-4 overflow-y-auto p-1 relative">
                    {Object.entries(shippingServices).map(([aggregator, services]) => {
                      const serviceArray = Array.isArray(services) ? services : [];

                      // Sort services to prioritize Ground Advantage
                      const sortedServices = serviceArray.sort((a, b) => {
                        const order: { [key: string]: number } = {
                          'GroundAdvantage': 1,
                          'Ground Advantage': 1,
                          'Priority': 2,
                          'Priority Mail': 2,
                          'First': 3,
                          'First-Class Mail': 3
                        };
                        return (order[a.service] || 999) - (order[b.service] || 999);
                      });

                      return (
                        <div key={aggregator}>
                          <div className="text-[13px] font-medium my-4 ml-2">
                            Carrier : <span className="font-semibold capitalize">{aggregator}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {sortedServices.map((service) => renderShippingCard(service))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
            <div className="col-start-2 bottom-7 ">
              <DialogClose asChild>
                <Button
                  disabled={!selectedCard || isSelectingShippingService}
                  onClick={handleConfirmSelection}
                  className="w-full"
                >
                  Confirm Selection
                </Button>
              </DialogClose>
            </div>
          </>
        ) : (
          <Card className="h-full flex flex-col justify-center items-center p-6">
            <CardContent className="text-center">
              <div className="text-xl font-semibold mb-4">Manual Order Creation Required</div>
              <p className="text-muted-foreground mb-6">
                This order cannot be processed automatically. Please create this order manually.
              </p>
            </CardContent>
            <CardFooter>
              <DialogClose asChild>
                <Button className="w-full">Close</Button>
              </DialogClose>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}
