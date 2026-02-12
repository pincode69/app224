export type FlightType = {
  id: number;
  title: string;
  from: string;
  to: string;
  fromDate: string;
  toDate: string;
  fromTime: string;
  toTime: string;
  airportFromTitle: string;
  airportToTitle: string;

  passengers: number;
  stewardesses: number;
  difficulty?: "easy" | "medium" | "hard";
  status?: "scheduled" | "in-progress" | "completed";
  weather?: string;
  durationMinutes?: number;
}