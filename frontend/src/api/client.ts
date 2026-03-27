import axios from "axios";
import { Example, OutputSchema } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const uploadTrainingData = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/api/upload-training-data", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const uploadContext = async (
  sessionId: string,
  exampleId: string,
  file: File
) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    `/api/upload-context/${sessionId}/${exampleId}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const updateExamples = async (
  sessionId: string,
  examples: Example[]
) => {
  const response = await api.post(
    `/api/update-examples/${sessionId}`,
    examples
  );
  return response.data;
};

export const splitDataset = async (
  sessionId: string,
  trainRatio: number,
  valRatio: number
) => {
  const response = await api.post(`/api/split-dataset/${sessionId}`, null, {
    params: { train_ratio: trainRatio, val_ratio: valRatio },
  });
  return response.data;
};

export const generateCode = async (sessionId: string, schema: OutputSchema) => {
  const response = await api.post(`/api/generate-code/${sessionId}`, schema);
  return response.data;
};

export const updateCode = async (sessionId: string, code: string) => {
  const response = await api.post(`/api/update-code/${sessionId}`, { code });
  return response.data;
};

export const getResults = async (sessionId: string) => {
  const response = await api.get(`/api/results/${sessionId}`);
  return response.data;
};

export const getSession = async (sessionId: string) => {
  const response = await api.get(`/api/session/${sessionId}`);
  return response.data;
};

export const createWebSocket = (sessionId: string) => {
  const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8000";
  return new WebSocket(`${WS_URL}/ws/optimize/${sessionId}`);
};
