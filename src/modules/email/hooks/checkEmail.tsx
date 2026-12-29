"use client";

import React from "react";
import MailFillIcon from "@/assets/mail-fill-icon";
import AuthForm from "@/components/composed/form/authForm";
import Footer from "@/components/navigation/Footer";
import Header from "@/components/navigation/Header";
import "../../../styles/custom-colors.css";

const OnBoardingCheckEmail: React.FC = () => {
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
          title="To login, check your email"
          subtitle="For security, we’ve sent you an email to nunezserigala@gmail.com. Simply click the link in the email and you’ll be set."
          sendButtonSubTitle="Didn’t get an email?"
          buttonTitle=""
          sendButtonVarient="secondary"
          inputs={[]}
          onSubmit={handleSubmit}
          icon={<MailFillIcon />}
          showForgotPassword={false}
          showRememberMe={false}
          showTermsAndConditions={false}
          showPasswordStrengthIndicator={false}
          showSendButton={true}
          sendButtonTitle="Send it again"
        />
      </section>
      <Footer />
    </div>
  );
};

export default OnBoardingCheckEmail;
