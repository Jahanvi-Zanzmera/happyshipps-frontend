/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "../../ui/custom-button";
import InputFields from "../../ui/custom-input";
// import { Dropdown } from 'primereact/dropdown';
import "primeicons/primeicons.css";
import "primereact/resources/primereact.min.css";
import "primereact/resources/themes/saga-blue/theme.css";
import { getUsersPickupAddress } from "../../../services/addressService";
import { useAppSelector } from "../../../store/hooks";
import "../../../styles/DateRangeDropdown.css";

const SelectCourierForm = () => {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [pickupAddresses, setPickupAddresses] = useState([]);

  useEffect(() => {
    const fetchPickupAddresses = async () => {
      if (accessToken) {
        const response = await getUsersPickupAddress(
          true,
          false,
          1,
          10,
          accessToken
        );
        if (response && response.success) {
          const addresses = response.data.map(
            (address: {
              data: {
                easyPostData: { street1: any; city: any; state: any; zip: any };
                _id: any;
              };
            }) => ({
              label: `${address.data.easyPostData.street1}, ${address.data.easyPostData.city}, ${address.data.easyPostData.state} ${address.data.easyPostData.zip}`,
              value: address.data._id,
            })
          );
          setPickupAddresses(addresses);
        }
      }
    };

    fetchPickupAddresses();
  }, [accessToken]);

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Select Courier</h2>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">Pickup From</label>
          <div className="relative">
            {/* <Dropdown
                            value={selectedAddress}
                            onChange={(e) => setSelectedAddress(e.value)}
                            options={pickupAddresses}
                            optionLabel="label"
                            placeholder="Select an address"
                            className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-md focus:outline-none ring-0 focus:ring-0 focus:border-gray-400"
                            panelClassName="custom-dropdown-options"
                        /> */}
          </div>
        </div>
        <div>
          <InputFields
            id="DeliverTo"
            name="DeliverTo"
            label="Deliver To"
            type="text"
            placeholder="United States"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <InputFields
          id="itemValue"
          name="itemValue"
          label="Item Value"
          type="text"
          placeholder="item Value"
          required
        />
        <InputFields
          id="Quantity"
          name="Quantity"
          label="Quantity"
          type="number"
          placeholder="Quantity"
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <InputFields
          id="appliedWeight"
          name="appliedWeight"
          label="Applied Weight"
          type="text"
          placeholder="Applied Weight"
          required
        />
        <InputFields
          id="dimensionalWeight"
          name="dimensionalWeight"
          label="Dimensional Weight"
          type="text"
          placeholder="Dimensional Weight"
          required
        />
        <InputFields
          id="chargedWeight"
          name="chargedweight"
          label="Charged Weight"
          type="text"
          placeholder="Charged Weight"
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <InputFields
          id="length"
          name="length"
          label="Length"
          type="text"
          placeholder="Length"
          required
        />
        <InputFields
          id="width"
          name="width"
          label="Width"
          type="text"
          placeholder="Width"
          required
        />
        <InputFields
          id="height"
          name="height"
          label="Height"
          type="text"
          placeholder="Height"
          required
        />
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">2 Couriers Found</h3>
        <div className="relative">
          <select className="pl-2 pr-8 py-1 border rounded-md appearance-none">
            <option>Best Rated</option>
          </select>
          <ChevronDown
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={16}
          />
        </div>
      </div>

      <div className="w-64 bg-gray-50 p-4 rounded-lg mb-4">
        <div className="flex items-center mb-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white mr-2">
            <span className="text-xs">X</span>
          </div>
          <h4 className="font-semibold">Xplore</h4>
        </div>
        <div className="bg-purple-200 h-2 rounded-full mb-2">
          <div
            className="bg-purple-500 h-2 rounded-full"
            style={{ width: "80%" }}
          ></div>
        </div>
        <div className="text-right text-sm text-gray-600 mb-2">80%</div>
        <div className="text-xl font-bold mb-2">$345.25</div>
        <div className="flex justify-between mb-2">
          {["Pickup", "Delivery", "Pickup"].map((label, index) => (
            <div key={index} className="text-center">
              <div className="relative inline-flex">
                <div className="w-16 h-16 border-4 border-purple-200 rounded-full">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-purple-500 font-semibold">
                      {[86, 96, 90][index]}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
        <div className="text-sm text-gray-600">
          Est. delivery time : 10-14 Days
        </div>
      </div>

      <Button className="w-full" variant="secondary">
        Ship Now
      </Button>
    </div>
  );
};

export default SelectCourierForm;
