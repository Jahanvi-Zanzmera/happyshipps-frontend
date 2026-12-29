import React, { useState, useEffect, useCallback } from "react";

interface PasswordStrengthIndicatorProps {
  password: string;
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
}) => {
  const [filledIndicators, setFilledIndicators] = useState(0);

  const calculateStrength = useCallback((pwd: string): number => {
    if (pwd.length === 0) return 0;

    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    return Math.min(score, 4);
  }, []);

  useEffect(() => {
    const score = calculateStrength(password);
    setFilledIndicators(score);
  }, [password, calculateStrength]);

  return (
    <div className="flex justify-between w-full max-w-md">
      {[...Array(4)].map((_, index) => (
        <div
          key={index}
          className={`mx-1 rounded-full h-2 w-1/4 transition-all duration-300 ${
            index < filledIndicators ? "bg-green-500" : "bg-grayScale-50"
          }`}
        ></div>
      ))}
    </div>
  );
};

export default PasswordStrengthIndicator;
