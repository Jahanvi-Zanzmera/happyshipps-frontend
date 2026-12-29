export interface SignUpData {
    userName: string;
    email: string;
    phoneNumber: string;
    password: string;
}

export interface SignInData {
    email: string;
    password: string;
}

export interface VerifyOtpData {
    emailOrderId: string;
    email: string;
    emailOtp: string;
}

export interface ResendOtpData {
    orderId: string;
}