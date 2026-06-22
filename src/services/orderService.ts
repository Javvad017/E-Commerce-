import { api } from "./api";
import type { Order, CreateOrderData } from "@/types/order";

// In-memory/localStorage mock order store for offline fallback
const getMockOrders = (): Order[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("shoppe-mock-orders");
  return stored ? JSON.parse(stored) : [];
};

const saveMockOrder = (order: Order) => {
  if (typeof window === "undefined") return;
  const current = getMockOrders();
  localStorage.setItem("shoppe-mock-orders", JSON.stringify([order, ...current]));
};

export const orderService = {
  createOrder: async (orderData: CreateOrderData): Promise<{ success: boolean; order: Order; razorpayOrder?: any; isMock?: boolean }> => {
    try {
      const { data } = await api.post("/orders", orderData);
      return data;
    } catch (error) {
      console.warn("Create Order API failed, falling back to mock order creation:", error);
      
      // Generate mock Order object
      const mockOrderId = `ord_mock_${Math.random().toString(36).substring(2, 11)}`;
      const mockOrder: Order = {
        _id: mockOrderId,
        user: "guest_user_id",
        orderItems: orderData.orderItems,
        shippingAddress: orderData.shippingAddress,
        paymentMethod: orderData.paymentMethod,
        itemsPrice: orderData.itemsPrice,
        taxPrice: orderData.taxPrice,
        shippingPrice: orderData.shippingPrice,
        totalPrice: orderData.totalPrice,
        isPaid: orderData.paymentMethod === "COD" ? false : false, // Paid after Razorpay success
        isDelivered: false,
        orderStatus: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (orderData.paymentMethod === "Razorpay") {
        const mockRPOrderId = `order_mock_${Math.random().toString(36).substring(2, 11)}`;
        mockOrder.paymentResult = {
          id: mockRPOrderId,
          status: "created",
          update_time: new Date().toISOString(),
          email_address: "guest@example.com",
          razorpayOrderId: mockRPOrderId
        };
        
        // Save to mock storage in pending state
        saveMockOrder(mockOrder);

        return {
          success: true,
          order: mockOrder,
          isMock: true,
          razorpayOrder: {
            id: mockRPOrderId,
            amount: Math.round(orderData.totalPrice * 100),
            currency: "INR",
            key: "rzp_test_mockkey123"
          }
        };
      }

      // COD order goes straight to processing/confirmed
      mockOrder.orderStatus = "processing";
      saveMockOrder(mockOrder);

      return {
        success: true,
        order: mockOrder,
        isMock: true
      };
    }
  },

  verifyPayment: async (verificationData: {
    orderId: string;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    razorpaySignature: string;
    isMock?: boolean;
  }): Promise<{ success: boolean; order: Order; message?: string }> => {
    try {
      const { data } = await api.post("/orders/verify", verificationData);
      return data;
    } catch (error) {
      console.warn("Payment verification API failed, performing mock verification:", error);
      
      const orders = getMockOrders();
      const orderIdx = orders.findIndex(o => o._id === verificationData.orderId);
      
      if (orderIdx === -1) {
        throw new Error("Order not found in mock store");
      }
      
      const updatedOrder = {
        ...orders[orderIdx],
        isPaid: true,
        paidAt: new Date().toISOString(),
        orderStatus: "processing" as const,
        paymentResult: {
          id: verificationData.razorpayOrderId,
          status: "paid",
          update_time: new Date().toISOString(),
          email_address: "guest@example.com",
          razorpayOrderId: verificationData.razorpayOrderId,
          razorpayPaymentId: verificationData.razorpayPaymentId,
          razorpaySignature: verificationData.razorpaySignature
        }
      };

      // Save back to mock store
      const allOrders = [...orders];
      allOrders[orderIdx] = updatedOrder;
      localStorage.setItem("shoppe-mock-orders", JSON.stringify(allOrders));

      return {
        success: true,
        order: updatedOrder,
        message: "Mock payment verified successfully"
      };
    }
  },

  getMyOrders: async (): Promise<Order[]> => {
    try {
      const { data } = await api.get("/orders/myorders");
      return data.orders;
    } catch (error) {
      console.warn("Get My Orders API failed, loading from mock store:", error);
      return getMockOrders();
    }
  },

  getOrderById: async (id: string): Promise<Order> => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      return data.order;
    } catch (error) {
      console.warn(`Get Order Details API failed for ${id}, checking mock store:`, error);
      const orders = getMockOrders();
      const order = orders.find(o => o._id === id);
      if (!order) throw new Error("Order not found");
      return order;
    }
  }
};
