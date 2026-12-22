/** Single place to report client errors. Connect a monitoring service here if needed. */
export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  console.error(error, context);
}
