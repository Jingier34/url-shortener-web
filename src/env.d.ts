/// <reference types="vite/client" />

// Environment variables the app reads; both are optional and have development defaults
interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_SHORT_LINK_BASE?: string;
}