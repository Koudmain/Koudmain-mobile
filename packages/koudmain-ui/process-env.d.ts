declare const process: {
  env: {
    EXPO_PUBLIC_REACT_NATIVE_PACKAGER_HOSTNAME?: string;
    EXPO_PUBLIC_BACKEND_PORT?: string;
    EXPO_PUBLIC_WORKER_PORT?: string;
    [key: string]: string | undefined;
  };
};
