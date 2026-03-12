/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH_DARK_LAUNCH: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
