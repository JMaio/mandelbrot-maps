declare module '*.json' {
  const value: any;
  export default value;
}

declare module '*.md?raw' {
  const value: string;
  export default value;
}

// vite-plugin-svgr: SVG imported as a React component.
// Hand-declared because TS 4.1 cannot parse the plugins' own
// type declarations; revisit at the TypeScript step.
declare module '*.svg?react' {
  import { FC, SVGProps } from 'react';
  const Component: FC<SVGProps<SVGSVGElement>>;
  export default Component;
}

// vite-plugin-pwa virtual module (subset we use).
declare module 'virtual:pwa-register/react' {
  import { Dispatch, SetStateAction } from 'react';
  export interface RegisterSWOptions {
    onRegisteredSW?: (
      swUrl: string,
      registration: ServiceWorkerRegistration | undefined,
    ) => void;
    onRegisterError?: (error: any) => void;
    onNeedRefresh?: () => void;
    onOfflineReady?: () => void;
  }
  export function useRegisterSW(
    options?: RegisterSWOptions,
  ): {
    needRefresh: [boolean, Dispatch<SetStateAction<boolean>>];
    offlineReady: [boolean, Dispatch<SetStateAction<boolean>>];
    updateServiceWorker: (reloadPage?: boolean) => Promise<void>;
  };
}
