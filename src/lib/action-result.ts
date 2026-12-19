import z from "zod";

export type ActionResult<T = void> = [T] extends [void]
  ? { success: true } | { success: false; error: string }
  : { success: true; data: T } | { success: false; error: string };

export function getActionError(error: unknown, fallback: string): string {
  if (error instanceof z.ZodError) return z.prettifyError(error);
  return fallback;
}
