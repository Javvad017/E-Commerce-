"use client";

// ============================================================
// Zustand Store — UI State
// ============================================================

import { create } from "zustand";

interface UIStore {
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isCartDrawerOpen: boolean;
  isDarkMode: boolean;
  searchQuery: string;
  recentSearches: string[];

  setMobileMenuOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setCartDrawerOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
  setSearchQuery: (query: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

export const useUIStore = create<UIStore>()((set, get) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isCartDrawerOpen: false,
  isDarkMode: false,
  searchQuery: "",
  recentSearches: [],

  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setCartDrawerOpen: (open) => set({ isCartDrawerOpen: open }),
  toggleDarkMode: () => set({ isDarkMode: !get().isDarkMode }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  addRecentSearch: (query) => {
    if (!query.trim()) return;
    const recent = get().recentSearches.filter((s) => s !== query);
    set({ recentSearches: [query, ...recent].slice(0, 8) });
  },

  clearRecentSearches: () => set({ recentSearches: [] }),
}));
