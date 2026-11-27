export interface HealthResponse {
  status: "online" | "offline";
  application: string;
  version: string;
  timestamp: string;
}
