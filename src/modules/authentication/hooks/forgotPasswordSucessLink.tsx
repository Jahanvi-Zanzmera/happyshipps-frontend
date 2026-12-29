"use client";

import EmptyFormContainer from "@/components/composed/form/emptyFormContainer";
import Footer from "@/components/navigation/Footer";
import Header from "@/components/navigation/Header";
import React from "react";
import SuccessVector from "@/assets/success-vector";

const OnBoardingForgotPasswordSuccessLink: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-bg-light-white">
      <Header href="/" linkText="Have an account?" registerText="Login" />
      <main className="auth-form-container flex-grow flex items-center justify-center">
        <EmptyFormContainer
          title="Success send a link"
          subtitle="Open link at your email and reset your password and make a new password again."
          icon={<SuccessVector />}
        />
      </main>
      <Footer />
    </div>
  );
};

export default OnBoardingForgotPasswordSuccessLink;
