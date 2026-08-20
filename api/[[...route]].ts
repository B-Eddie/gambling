import { handle } from "hono/vercel";
import app from "../backend/src/index.ts";

export const runtime = "nodejs";

export const GET = handle(app);
export const POST = handle(app);