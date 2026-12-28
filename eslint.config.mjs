import next from "eslint-config-next";
const config = [{ ignores: [".next/**", "public/**", "next-env.d.ts"] }, ...next];
export default config;
