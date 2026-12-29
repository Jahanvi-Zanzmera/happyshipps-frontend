import { createApi } from "../common/api-factory";
import { RateCalculatorPayload, RateCalculatorResponse, PincodeServiceabilityPayload, PincodeServiceabilityResponse } from "./types";

const TOOLS_BASE_URL = "";
const api = createApi(TOOLS_BASE_URL);

export const toolsApi = {
    rateCalculator: (payload: RateCalculatorPayload) =>
        api.post<RateCalculatorResponse[], RateCalculatorPayload>("/rate-calculator", payload),

    pincodeServiceability: (payload: PincodeServiceabilityPayload) =>
        api.get<PincodeServiceabilityResponse>("/pincode-serviceability", payload),
};