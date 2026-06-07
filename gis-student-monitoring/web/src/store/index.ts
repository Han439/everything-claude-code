import { create } from "zustand";
import {
  ICard,
  IClass,
  ILog,
  IMapFilters,
  IPosition,
  IStudent,
} from "../interfaces";
import { IProperty } from "../interfaces/property.interface";

const EMPTY_FILTERS: IMapFilters = {
  faculty: null,
  classId: null,
  status: null,
};

interface IState {
  students: IStudent[];
  classes: IClass[];
  cards: ICard[];
  logs: ILog[];
  positions: IPosition[];
  properties: IProperty[];

  /** Map UI state shared across the dashboard panels. */
  filters: IMapFilters;
  selectedAreaId: number | null;

  setStudents: (students: IStudent[]) => void;
  setClasses: (classes: IClass[]) => void;
  setCards: (cards: ICard[]) => void;
  setLogs: (logs: ILog[]) => void;
  setPositions: (positions: IPosition[]) => void;
  setProperties: (props: IProperty[]) => void;

  setFilters: (filters: Partial<IMapFilters>) => void;
  resetFilters: () => void;
  setSelectedAreaId: (id: number | null) => void;
}

export const useStore = create<IState>()((set, get) => ({
  students: [],
  classes: [],
  cards: [],
  logs: [],
  positions: [],
  properties: [],
  filters: EMPTY_FILTERS,
  selectedAreaId: null,

  setStudents: (students: IStudent[]) => {
    set({ students });
  },

  setClasses(classes) {
    set({ classes });
  },

  setCards(cards) {
    set({ cards });
  },

  setLogs(logs) {
    set({ logs });
  },

  setPositions(positions) {
    set({ positions });
  },

  setProperties(props) {
    set({ properties: props });
  },

  setFilters(filters) {
    set({ filters: { ...get().filters, ...filters } });
  },

  resetFilters() {
    set({ filters: EMPTY_FILTERS });
  },

  setSelectedAreaId(id) {
    set({ selectedAreaId: id });
  },
}));
