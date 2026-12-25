import type { Severity } from "../types/api";

export const diseaseEarlyBlight: {
  id: number; label: string; crop: string; name: string;
  causeType: "healthy" | "fungal" | "bacterial" | "viral";
  symptoms: string; treatment: string; prevention: string;
  severity: Severity;
} = {
  id: 1,
  label: "Tomato___Early_blight",
  crop: "Tomato",
  name: "Early blight",
  causeType: "fungal",
  symptoms: "Brown concentric spots on older leaves, yellow halos.",
  treatment: "Remove affected leaves, apply copper fungicide, improve airflow.",
  prevention: "Rotate crops, water at the base, mulch to avoid soil splash.",
  severity: "moderate",
};

export const predictionSample: {
  id: number; imagePath: string; heatmapPath?: string;
  disease: any; confidence: number; topK: any[];
  provider: string; createdAt: string;
} = {
  id: 101,
  imagePath: "/uploads/demo-tomato.jpg",
  heatmapPath: "/uploads/demo-tomato-cam.png",
  disease: diseaseEarlyBlight,
  confidence: 0.94,
  topK: [
    { label: "Tomato___Early_blight", name: "Early blight", confidence: 0.94 },
    { label: "Tomato___Septoria_leaf_spot", name: "Septoria leaf spot", confidence: 0.04 },
    { label: "Tomato___healthy", name: "Healthy", confidence: 0.02 },
  ],
  provider: "plant-api",
  createdAt: "2026-11-12T10:30:00Z",
};