// Frontend\src\store\signupSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SignupState {
    emailOrderId: string | null;
    email: string | null;
}

const initialState: SignupState = {
    emailOrderId: null,
    email: null,
};

const signupSlice = createSlice({
    name: 'signup',
    initialState,
    reducers: {
        setSignupData: (state, action: PayloadAction<SignupState>) => {
            state.emailOrderId = action.payload.emailOrderId;
            state.email = action.payload.email;
        },
        clearSignupData: (state) => {
            state.emailOrderId = null;
            state.email = null;
        },
    },
});

export const { setSignupData, clearSignupData } = signupSlice.actions;
export default signupSlice.reducer;