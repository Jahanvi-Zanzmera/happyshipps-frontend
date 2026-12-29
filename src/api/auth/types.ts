import { UserRole, ID, Email } from "../common/shared-types";

export interface SignUpPayload {
    userName: string;
    email: Email;
    phoneNumber: string;
    password: string;
    role: UserRole;
}

export interface SignInPayload {
    email: Email;
    password: string;
}

export interface VerifyOtpPayload {
    email: Email;
    emailOtp: string;
}

export interface ResendOtpPayload {
    email: Email;
}

export interface ChangePasswordPayload {
    oldPassword: string;
    newPassword: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: ID;
        userName: string;
        email: Email;
        role: UserRole;
        // Add other user properties as needed
    };
}

export interface OtpResponse {
    message: string;
    success: boolean;
}

export interface RefreshTokenPayload {
    refreshToken: string;
}

export interface ForgotPasswordPayload {
    email: Email;
}

export interface ResetPasswordPayload {
    password: string;
    token: string;
}
