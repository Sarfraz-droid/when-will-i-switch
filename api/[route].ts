import { handleApi } from "../src/server/runtime";

export default {
  fetch(request: Request) {
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
    return handleApi(request, ip ?? "unknown");
  },
};
