"use client";
import { create } from "zustand";

interface UIState {
  popupVisible: boolean;
  showPopup: () => void;
  hidePopup: () => void;
}

export const useUI = create<UIState>((set) => ({
  popupVisible: false,
  showPopup: () => {
    set({ popupVisible: true });
    setTimeout(() => set({ popupVisible: false }), 4000);
  },
  hidePopup: () => set({ popupVisible: false }),
}));
