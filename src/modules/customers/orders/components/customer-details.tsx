import React from "react";
import { useUserStore } from "../../../authentication/store/user";
import ChangePassword from "@/modules/customers/profile/components/change-password";

//TODO: Create proper design
const CustomerDetails = () => {
  const { currentUser } = useUserStore();

  return (
    <section>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Customer Profile</h1>
        <ChangePassword />
      </div>
      <div className="bg-white rounded-xl shadow-md p-3 mt-4">
        <h2 className="block text-lg leading-tight font-medium text-black capitalize">
          {currentUser?.userName}
        </h2>
        {[
          { label: "Email", value: currentUser?.email },
          { label: "Phone", value: currentUser?.phoneNumber },
          // { label: "Shipments per day", value: currentUser?.shipmentPerDay },
        ].map(({ label, value }) => (
          <div key={label} className="sm:flex items-center mt-2 gap-2">
            <p>{label}: </p>
            <p className="text-grayScale-500">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CustomerDetails;
