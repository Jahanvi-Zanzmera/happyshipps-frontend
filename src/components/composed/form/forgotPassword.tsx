import React from "react";
import Link from "next/link";

export const ForgotPassword: React.FC = () => (
  <Link
    href="/forgot-password"
    className="text-sm sm:text-base text-black underline hover:underline"
  >
    Forgot password?
  </Link>
);
