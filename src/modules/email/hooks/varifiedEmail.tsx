"use client";

import React from "react";
import MailCheckFillIcon from "@/assets/mail-check-fill-icon";
import AuthForm from "@/components/composed/form/authForm";
import Footer from "@/components/navigation/Footer";
import Header from "@/components/navigation/Header";
import "../../../styles/custom-colors.css";

const OnBoardingVerifiedEmail: React.FC = () => {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
  };

  return (
    <div className="flex flex-col min-h-screen bg-light-grey">
      <Header
        href="/sign-up"
        linkText="Don’t have an account?"
        registerText="Register"
      />
      <section className="auth-form-container flex-grow flex items-center justify-center">
        <AuthForm
          title="Email Verified"
          subtitle="Your email address nunezserigala@gmail.com S has been verified. In the future, you need to use this email address when logging in to Yotro."
          buttonTitle="Continue"
          inputs={[]}
          onSubmit={handleSubmit}
          icon={<MailCheckFillIcon />}
          showForgotPassword={false}
          showRememberMe={false}
          showTermsAndConditions={false}
          showPasswordStrengthIndicator={false}
        />
      </section>
      <Footer />
    </div>
  );
};

export default OnBoardingVerifiedEmail;
