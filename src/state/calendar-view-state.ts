import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface CalendarViewState {
  compact: boolean;
  toggle: () => void;
}

/** How the calendar shows a day: the timeline or the compact list. */
export const useCalendarViewStore = create<CalendarViewState>()(
  persist(
    (set) => ({
      compact: false,
      toggle: () => set((state) => ({ compact: !state.compact })),
    }),
    { name: 'babytimer.calendar-view.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
