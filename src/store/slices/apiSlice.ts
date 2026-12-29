// src/store/slices/apiSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ApiState {
    loading: boolean;
    error: string | null;
}

const initialState: ApiState = {
    loading: false,
    error: null,
};

const apiSlice = createSlice({
    name: 'api',
    initialState,
    reducers: {
        apiRequestStart(state) {
            state.loading = true;
            state.error = null;
        },
        apiRequestSuccess(state) {
            state.loading = false;
        },
        apiRequestFailure(state, action: PayloadAction<string>) {
            state.loading = false;
            state.error = action.payload;
        },
    },
});

export const { apiRequestStart, apiRequestSuccess, apiRequestFailure } = apiSlice.actions;
export default apiSlice.reducer;

// Define action types
export type ApiRequestStartAction = ReturnType<typeof apiRequestStart>;
export type ApiRequestFailureAction = ReturnType<typeof apiRequestFailure>;
