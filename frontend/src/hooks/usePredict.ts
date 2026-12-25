import { useState, useEffect, useCallback } from "react";

export const usePredict = () => {
  const [pending, setPending] = useState(false);

  const sendMessage = useCallback(async (payload: { text?: string; image?: File }) => {
    setPending(true);
    try {
      const formData = new FormData();
      if (payload.image) {
        formData.append("image", payload.image);
      }
      if (payload.text) {
        formData.append("message", payload.text);
      }

      const res = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Classification failed");
      }

      // Navigate to chat with prediction
      // In a real app, this would use router.navigate
      // But for mock purposes, we'll just return the data
      return data;
    } catch (err: any) {
      console.error("Prediction error:", err);
      throw err;
    } finally {
      setPending(false);
    }
  }, []);

  const clearSending = useCallback(() => {
    setPending(false);
  }, []);

  return {
    sendMessage,
    isSending: pending,
    clearSending,
  };
};