// ============================================================
// Jest Setup File
// Extends Jest matchers with @testing-library/jest-dom
// ============================================================

import "@testing-library/jest-dom";

// Mock Next.js router
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// Mock framer-motion to prevent animation-related test failures
jest.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: any) =>
      require("react").createElement("div", props, children),
    span: ({ children, ...props }: any) =>
      require("react").createElement("span", props, children),
    button: ({ children, ...props }: any) =>
      require("react").createElement("button", props, children),
    ul: ({ children, ...props }: any) =>
      require("react").createElement("ul", props, children),
    li: ({ children, ...props }: any) =>
      require("react").createElement("li", props, children),
  },
  AnimatePresence: ({ children }: any) => children,
  useAnimation: () => ({ start: jest.fn(), stop: jest.fn() }),
  useInView: () => true,
}));

// Mock react-hot-toast
jest.mock("react-hot-toast", () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
    loading: jest.fn(),
    dismiss: jest.fn(),
  },
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    loading: jest.fn(),
    dismiss: jest.fn(),
  },
  Toaster: () => null,
}));

// Polyfill IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() { return null; }
  unobserve() { return null; }
  disconnect() { return null; }
} as any;

// Polyfill ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};
