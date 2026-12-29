import React from "react";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
  caption?: string;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({
  title,
  subtitle,
  caption,
}) => (
  <div className="mb-5">
    <h2 className="text-center text-xl sm:text-2xl text-grayScale-700">
      {title}
    </h2>
    <p className="font-normal text-base text-center mt-1 text-grayScale-500 text-txt-light-grey">
      {subtitle}
    </p>
    {caption && (
      <p className="font-normal text-base text-center mt-5 text-grayScale-500">
        {caption}
      </p>
    )}
  </div>
);
