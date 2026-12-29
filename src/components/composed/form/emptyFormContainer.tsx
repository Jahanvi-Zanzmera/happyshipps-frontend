"use client";

import React from "react";

interface EmptyFormContainerProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}

const EmptyFormContainer: React.FC<EmptyFormContainerProps> = ({
  title,
  subtitle,
  icon,
}) => {
  return (
    <div className="flex flex-col justify-center items-center p-4 md:p-6">
      <section className="bg-white p-5 sm:p-8 w-full max-w-md border border-solid border-border-light-white rounded-2xl">
        <div className="flex justify-center mb-4 xl:mb-6 mx-auto">
          <div className="flex items-center justify-center">
            <div className="outer-circle h-36 w-36 relative rounded-full flex items-center justify-center">
              <div className="inner-circle h-28 w-28 rounded-full flex items-center justify-center">
                <div className="w-14 h-[75px] sm:w-8 sm:h-8 rounded-full flex items-center justify-center">
                  {icon}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-medium text-center text-xl sm:text-2xl text-grayScale-700">
            {title}
          </h2>
          <p className="font-normal text-base text-center mt-1 text-grayScale-500">
            {subtitle}
          </p>
        </div>
      </section>
    </div>
  );
};

export default EmptyFormContainer;
