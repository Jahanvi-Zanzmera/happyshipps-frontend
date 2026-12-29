import { Modal } from "@/components/modal";
import React, { useState } from "react";
import AddressForm from "../../../orders/create/address-form";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export const AddNewAddressCard = () => {
  const [open, setOpen] = useState(false);

  return (
    <Modal
      modalContent={<AddressForm open={open} setOpen={setOpen} />}
      title="Add New Address"
      content={
        <div className="flex h-full items-center justify-center rounded-lg border border-dashed shadow-sm">
          <Button variant="ghost">
            <PlusCircle /> &nbsp; Add Address
          </Button>
        </div>
      }
      open={open}
      setOpen={setOpen}
      classes={{
        card: "rounded-xl border bg-card text-card-foreground shadow bg-grayScale",
        cardContent: "h-full",
      }}
    />
  );
};
