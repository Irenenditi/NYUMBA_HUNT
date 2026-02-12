// Environment variables for the frontend
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      REACT_APP_API_URL: string;
      NODE_ENV: string;
      PUBLIC_URL: string;
    }
  }
}

export {};
