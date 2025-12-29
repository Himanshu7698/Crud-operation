import { create } from "zustand";
import type { useGlobalLoaderType } from "../types";

export const useGlobalLoader = create<useGlobalLoaderType>((set) => ({
    isLoading: false,
    setIsLoading: (value: boolean) => set(() => ({ isLoading: value })),
}));
