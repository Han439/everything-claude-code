import axios from "axios";
import { getEndpoint } from "../constants";

/**
 * Server-side analytics endpoints (the NestJS `analytics` controller).
 * The dashboard derives the same values client-side from the raw data, but
 * these are available for parity / heavier datasets.
 */
const getOverview = async () => {
  return axios.get(getEndpoint().analytics.overview);
};

const getAreaStats = async () => {
  return axios.get(getEndpoint().analytics.areaStats);
};

const getLocations = async () => {
  return axios.get(getEndpoint().analytics.locations);
};

export const analyticsService = {
  getOverview,
  getAreaStats,
  getLocations,
};
