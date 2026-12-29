/* eslint-disable @typescript-eslint/no-explicit-any */
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { adminApi } from "@/api/admin";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Loader from "@/components/composed/loader";

interface AddressVerificationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (selectedAddress: any) => void;
    originalAddress: {
        name: string;
        company: string;
        street1: string;
        street2: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        phone: string;
        email: string;
        serviceId: string;
    };
    orderId: string;
}

export function AddressVerificationDialog({
    isOpen,
    onClose,
    onConfirm,
    originalAddress,
    orderId,
}: AddressVerificationDialogProps) {
    const [verifiedAddress, setVerifiedAddress] = useState<any>(null);
    const [selectedAddress, setSelectedAddress] = useState<'original' | 'verified'>('original');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const verifyAddress = async () => {
            if (!verifiedAddress && originalAddress) {
                setIsLoading(true);
                setError(null);
                try {
                    const response = await adminApi.verifyAddress({
                        orderId: orderId,
                        serviceId: originalAddress.serviceId,
                        address: originalAddress
                    });
                    setVerifiedAddress(response.serviceData);
                } catch (err) {
                    console.error("error", err);
                    setError("Failed to verify address");
                } finally {
                    setIsLoading(false);
                }
            }
        };

        if (isOpen) {
            verifyAddress();
        }
    }, [isOpen, orderId, originalAddress, verifiedAddress]);

    const handleConfirm = () => {
        onConfirm(selectedAddress === 'original' ? originalAddress : verifiedAddress);
        onClose();
    };

    const AddressDisplay = ({ address, title }: { address: any; title: string }) => {
        // console.log("AddressDisplay Props:", { address, title });

        return (
            <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">{title}</h3>
                <div className="text-sm space-y-1">
                    <p>{address.name}</p>
                    {address.company && <p>{address.company}</p>}
                    <p>{address.street1}</p>
                    {address.street2 && <p>{address.street2}</p>}
                    <p>{`${address.city}, ${address.state} ${address.zip}`}</p>
                    <p>{address.country}</p>
                    <p>{address.phone}</p>
                </div>
            </div>
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Verify Shipping Address</DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="h-48 flex items-center justify-center">
                        <Loader />
                    </div>
                ) : error ? (
                    <div className="text-red-500 text-center p-4">{error}</div>
                ) : (
                    <div className="space-y-4">
                        <RadioGroup
                            value={selectedAddress}
                            onValueChange={(value: 'original' | 'verified') => setSelectedAddress(value)}
                            className="grid grid-cols-2 gap-4"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="original" id="original" />
                                    <label htmlFor="original">Original Address</label>
                                </div>
                                <AddressDisplay address={originalAddress} title="Original Address" />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="verified" id="verified" />
                                    <label htmlFor="verified">Verified Address</label>
                                </div>
                                <AddressDisplay address={verifiedAddress} title="Verified Address" />
                            </div>
                        </RadioGroup>

                        <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button onClick={handleConfirm}>
                                Continue with Selected Address
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
} 