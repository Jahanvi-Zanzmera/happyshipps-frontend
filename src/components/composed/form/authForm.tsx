import PasswordStrengthIndicator from "@/components/ui/password-strength";
import { InputFieldProps } from "@/types/InputFieldProps";
import React from "react";
import "../../../styles/common-custom.css";
import CustomButton from "../../ui/custom-button";
import InputFields from "../../ui/custom-input";
import { AuthHeader } from "./authHeader";
import { AuthIcon } from "./authIcon";
import { TermsAndConditions } from "./termsAndConditions";
import { RememberMe } from "./rememberMe";
import { ForgotPassword } from "./forgotPassword";

interface AuthFormProps {
  title: string;
  buttonTitle: string;
  subtitle: string;
  caption?: string;
  inputs: InputFieldProps[];
  rememberMe?: boolean;
  onRememberMeToggle?: () => void;
  onSubmit: (event: React.FormEvent) => void;
  icon: React.ReactNode;
  showRememberMe?: boolean;
  showForgotPassword?: boolean;
  showTermsAndConditions?: boolean;
  showPasswordStrengthIndicator?: boolean;
  showSendButton?: boolean;
  sendButtonVarient?: "primary" | "secondary";
  sendButtonTitle?: string;
  sendButtonSubTitle?: string;
  password?: string;
  onResendOtp?: () => void;
}

//TODO: Either implement remember feature or remove it

const AuthForm: React.FC<AuthFormProps> = ({
  title,
  subtitle,
  caption,
  inputs,
  onSubmit,
  icon,
  showTermsAndConditions = false,
  showPasswordStrengthIndicator = false,
  sendButtonVarient = "secondary",
  showSendButton = false,
  showForgotPassword = false,
  showRememberMe = false,
  rememberMe = false,
  onRememberMeToggle,
  buttonTitle,
  sendButtonTitle,
  password,
  onResendOtp,
}) => {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen sm:min-h-full responsive-div box px-4">
      <div className="bg-white p-5 sm:p-8 md:w-[480px] w-full max-w-md border border-solid border-light-white rounded-2xl">
        <AuthIcon icon={icon} />
        <div className="mb-5"></div>
        <AuthHeader title={title} subtitle={subtitle} caption={caption} />

        <form onSubmit={onSubmit}>
          <div className="flex flex-col gap-4 xl:gap-6">
            {inputs.length > 0 && (
              <div className="flex flex-col gap-4">
                {inputs.map((input: InputFieldProps) => (
                  <InputFields key={input.id} {...input} />
                ))}

                {showPasswordStrengthIndicator && (
                  <PasswordStrengthIndicator password={password || ""} />
                )}

                {(showRememberMe || showForgotPassword) && (
                  <div className="flex flex-row justify-between items-center">
                    {showRememberMe && (
                      <RememberMe
                        checked={rememberMe}
                        onChange={onRememberMeToggle || (() => { })}
                      />
                    )}
                    {showForgotPassword && <ForgotPassword />}
                  </div>
                )}

              </div>
            )}

            {buttonTitle && (
              <CustomButton variant={sendButtonVarient} className="w-full my-2" type="submit">{buttonTitle}</CustomButton>
            )}
          </div>

          {showSendButton && (
            <div className="flex justify-center items-center my-2">
              <button
                type="button"
                className="text-base font-medium sm:text-base text-center text-txt-light-dark underline hover:underline sm:mt-0"
                onClick={onResendOtp}
              >
                {sendButtonTitle}
              </button>
            </div>
          )}


          {/* {showSendButton && (
            <div className="flex flex-col gap-2">
              {sendButtonSubTitle && (
                <p className="font-normal text-base text-center text-grayScale-500">
                  {sendButtonSubTitle}
                </p>
              )}
              <CustomButton  variant={sendButtonVarient} onClick={onResendOtp}>
                {sendButtonTitle}
              </CustomButton>
            </div>
          )} */}

          {showTermsAndConditions && <TermsAndConditions />}
        </form>
      </div>
    </div>
  );
};

export default AuthForm;
