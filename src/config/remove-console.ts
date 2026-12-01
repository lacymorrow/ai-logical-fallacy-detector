/**
 * `compiler.removeConsole` for next.config.ts.
 *
 * Production strips console calls (DISABLE_LOGGING overrides), but console.error
 * always survives unless DISABLE_ERROR_LOGGING=true. Without it a server error
 * leaves nothing in the runtime logs to explain itself.
 */
export function getRemoveConsole(env: Record<string, string | undefined>) {
  const disableLogging =
    env.DISABLE_LOGGING === "true" || (env.NODE_ENV === "production" && !env.DISABLE_LOGGING);

  if (!disableLogging) return false;

  return env.DISABLE_ERROR_LOGGING === "true" ? true : { exclude: ["error"] };
}
