/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const getUsersPickupAddress = async (
  pickupAddress: boolean,
  deliveryAddress: boolean,
  page: number,
  limit: number,
  token: string
) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/retrieve-address`, {
      params: {
        pickupAddress,
        deliveryAddress,
        page,
        limit,
      },
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error: any) {
    if (
      error.response?.data?.errors &&
      Array.isArray(error.response.data.errors)
    ) {
      error.response.data.errors.forEach((err: any) => {
        toast.error(err.msg);
      });
    } else {
      toast.error("Something went wrong.");
    }
  }
};
