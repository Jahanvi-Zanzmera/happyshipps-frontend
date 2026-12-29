import Image from "next/image";
import { LinearRefreshIcon, LinearWalletIcon, PlusIcon } from "../icons";
import { Button } from "../ui/button";
import UserDropDown from "./UserDropDown";

const Header = () => {
  return (
    <div className="w-full flex items-center justify-between border-b-2 border-light-gray py-7 px-9 fixed bg-white">
      <div className="flex items-center gap-3">
        <Image
          src="/assets/images/Logo.png"
          alt="logo"
          width={40}
          height={40}
          bg-white
        />
        <h2 className="text-2xl font-semibold">Happy Shipps</h2>
      </div>
      <div className="flex gap-5 items-center">
        <Button className="py-6 gap-2">
          <PlusIcon />
          <span>Create Order</span>
        </Button>
        <div className="border border-light-gray rounded-xl p-3 flex items-center gap-2.5 shadow">
          <LinearWalletIcon />
          <div className="primary-gradient-clip">$0</div>
          <LinearRefreshIcon />
        </div>
        <div className="border-r-2 h-4 border-light-gray mr-2"></div>
        <UserDropDown />
      </div>
    </div>
  );
};

export default Header;
