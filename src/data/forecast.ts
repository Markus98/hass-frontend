import type { Connection } from "home-assistant-js-websocket";
import type { HomeAssistant } from "../types";

export interface ForecastPoint {
  datetime: string;
  value: number | null;
}

export interface Forecast {
  entity_id: string;
  provider: string;
  unit_of_measurement: string | null;
  points: ForecastPoint[];
  last_changed: string;
}

export type ForecastEvent = Record<string, { forecast: Forecast | null }>;

export interface ForecastProviderInfo {
  provider: string;
  last_changed: string;
}

export const subscribeForecasts = (
  connection: Connection,
  entityIds: string[],
  startTime: Date,
  callback: (event: ForecastEvent) => void
) =>
  connection.subscribeMessage<ForecastEvent>(callback, {
    type: "forecast/subscribe",
    entity_ids: entityIds,
    start_time: startTime.toISOString(),
  });

export interface ForecastTargetInfo {
  entity_id: string;
  last_changed: string;
}

export const fetchForecastTargets = (hass: HomeAssistant, provider: string) =>
  hass.callWS<ForecastTargetInfo[]>({
    type: "forecast/targets",
    provider,
  });

export const fetchForecastList = (hass: HomeAssistant) =>
  hass.callWS<Record<string, ForecastProviderInfo[]>>({
    type: "forecast/list",
  });
