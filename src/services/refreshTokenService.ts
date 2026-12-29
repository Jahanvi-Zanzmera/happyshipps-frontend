import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const refreshToken = async (refreshToken: string) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/refresh-token`,
      { refreshToken },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error refreshing token", error);
    throw error;
  }
};
