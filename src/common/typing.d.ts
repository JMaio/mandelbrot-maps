declare module '*.json' {
  const value: any;
  export default value;
}

declare module '*.md?url' {
  const value: string;
  export default value;
}
