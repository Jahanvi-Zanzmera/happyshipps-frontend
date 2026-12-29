import React from "react";

interface AuthIconProps {
  icon: React.ReactNode;
}

export const AuthIcon: React.FC<AuthIconProps> = ({ icon }) => (
  <div className="flex justify-center">
    <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
      <div className="outer-circle relative w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center">
        <div className="inner-circle w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center">
          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center">
            {icon}
          </div>
        </div>
      </div>
    </div>
  </div>
);
