export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5555";

export const getEndpoint = (id?: number) => ({
  students: {
    getAll: `${API_URL}/students`,
    create: `${API_URL}/students/create`,
    update: `${API_URL}/students/update/${id}`,
    delete: `${API_URL}/students/delete/${id}`,
  },
  cards: {
    getAll: `${API_URL}/cards`,
    create: `${API_URL}/cards/create`,
    update: `${API_URL}/cards/update/${id}`,
    delete: `${API_URL}/cards/delete/${id}`,
  },
  class: {
    getAll: `${API_URL}/class`,
    create: `${API_URL}/class/create`,
    update: `${API_URL}/class/update/${id}`,
    delete: `${API_URL}/class/delete/${id}`,
  },
  positions: {
    getAll: `${API_URL}/positions`,
    delete: `${API_URL}/positions/delete/${id}`,
  },
  logs: {
    getAll: `${API_URL}/logs`,
  },
  props: {
    getAll: `${API_URL}/property`,
    create: `${API_URL}/property/create`,
    update: `${API_URL}/property/update/${id}`,
    delete: `${API_URL}/property/delete/${id}`,
  },
  analytics: {
    overview: `${API_URL}/analytics/overview`,
    areaStats: `${API_URL}/analytics/area-stats`,
    locations: `${API_URL}/analytics/locations`,
  },
});
