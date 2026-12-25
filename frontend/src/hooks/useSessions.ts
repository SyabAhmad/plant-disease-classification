import { useState, useEffect, useCallback } from "react";

export const useSessions = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat/sessions");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load sessions");
      setSessions(data.sessions || [data]);
    } catch (err: any) {
      console.error("Load sessions error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (sessionId: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}/messages`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load messages");
      return data.messages || [];
    } catch (err: any) {
      console.error("Load messages error:", err);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createSession = useCallback(async (title: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create session");
      setSessions(prev => [data.session, ...prev]);
      return data.session;
    } catch (err: any) {
      console.error("Create session error:", err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    sessions,
    isLoading,
    loadSessions,
    loadMessages,
    createSession,
  };
};