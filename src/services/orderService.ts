/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Function to create user order
export const createUserOrder = async (orderData: any, token: string) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/create-user-order`,
      orderData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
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
      toast.error("An unexpected error occurred.");
    }
  }
};

export const getUserOrders = async (
  page: number,
  Limit: number,
  token: string
) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/retrieve-user-wise-order`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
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
      toast.error("Something Went Wrong .");
    }
  }
};
