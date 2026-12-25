export type Severity = "none" | "low" | "moderate" | "high";

export type User = {
  id: number; name: string; email: string;
  role: "user" | "admin"; createdAt: string;
};

export type Disease = {
  id: number; label: string; crop: string; name: string;
  causeType: "healthy" | "fungal" | "bacterial" | "viral";
  symptoms: string; treatment: string; prevention: string;
  severity: Severity;
};

export type TopK = { label: string; name: string; confidence: number };

export type Prediction = {
  id: number; imagePath: string; heatmapPath?: string;
  disease: Disease | null; confidence: number; topK: TopK[];
  provider: string; createdAt: string;
};

export type Message = {
  id: number; sessionId: number;
  role: "user" | "assistant";
  content: string;
  imagePath?: string;
  prediction?: Prediction;
  status?: "sending" | "sent" | "failed";
  createdAt: string;
};

export type Session = {
  id: number; title: string; createdAt: string; updatedAt: string;
};