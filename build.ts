import tailwind from "bun-plugin-tailwind";

const result = await Bun.build({
  entrypoints: ["./src/web/index.html"],
  outdir: "./dist",
  plugins: [tailwind],
  minify: true,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
if (!result.success) throw new AggregateError(result.logs, "Frontend build failed");
