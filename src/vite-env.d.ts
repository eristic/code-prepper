/// <reference types="vite/client" />
declare module '@babel/standalone';
declare module '*.py?raw' {
  const src: string;
  export default src;
}
