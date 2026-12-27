import { defineConfig, type UserConfig } from "vite";
import { qwikVite } from "@qwik.dev/core/optimizer";
import { qwikRouter } from "@qwik.dev/router/vite";

export default defineConfig((): UserConfig => {
  return {
    plugins: [qwikRouter({ trailingSlash: false }), qwikVite()],
    resolve: {
      tsconfigPaths: true,
    },
  };
});
