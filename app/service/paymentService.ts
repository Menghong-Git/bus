import axios from "axios";
import Cookies from "js-cookie";

const NEXT_PUBLIC_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

class PaymentService {
  private client;

  constructor() {
    this.client = axios.create({
      baseURL: NEXT_PUBLIC_API_URL,
      headers: { "Content-Type": "application/json" },
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // REQUEST
    this.client.interceptors.request.use(
      (config) => {
        // Get token from multiple sources
        const token =
          Cookies.get("auth_token") || localStorage.getItem("auth_token");
        console.log(
          "💰 Payment Service - Token:",
          token ? "Present" : "Missing",
          "for:",
          config.url
        );

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log("💰 Payment Service - Authorization header set");
        } else {
          console.error("💰 Payment Service - No authentication token found!");
        }
        return config;
      },
      (error) => {
        console.error("💰 Payment Service - Request error:", error);
        return Promise.reject(error);
      }
    );

    // RESPONSE
    this.client.interceptors.response.use(
      (response) => {
        console.log(
          "💰 Payment Service - Response success:",
          response.status,
          response.config.url
        );
        return response;
      },
      (error) => {
        console.error("💰 Payment Service - Response error:", {
          status: error.response?.status,
          url: error.config?.url,
          message: error.response?.data?.message,
          data: error.response?.data,
        });

        if (error.response?.status === 401) {
          console.error(
            "💰 Payment Service - Authentication failed, redirecting to login"
          );
          // Don't redirect automatically, let the component handle it
        }
        return Promise.reject(error);
      }
    );
  }

  async createPayment(data: {
    bookingId: string;
    amount: number;
    method: "CARD" | "STRIPE" | "MOCK";
    token?: string;
  }) {
    console.log("💰 Creating payment with data:", data);
    try {
      const response = await this.client.post("/payments", data);
      console.log("💰 Payment created successfully:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("💰 Payment creation failed:", error);
      throw new Error(
        error.response?.data?.message || "Payment creation failed"
      );
    }
  }

  async confirmPayment(paymentId: string) {
    console.log("💰 Confirming payment:", paymentId);
    try {
      const response = await this.client.patch(
        `/payments/${paymentId}/confirm`
      );
      console.log("💰 Payment confirmed successfully:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("💰 Payment confirmation failed:", error);
      throw new Error(
        error.response?.data?.message || "Payment confirmation failed"
      );
    }
  }

  async getPayment(paymentId: string) {
    try {
      const response = await this.client.get(`/payments/${paymentId}`);
      return response.data;
    } catch (error: any) {
      console.error("💰 Get payment failed:", error);
      throw new Error(error.response?.data?.message || "Failed to get payment");
    }
  }
}

export const paymentService = new PaymentService();
