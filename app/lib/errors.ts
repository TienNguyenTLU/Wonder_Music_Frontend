import axios from "axios"

/** Extract a human readable message from an unknown thrown value (axios or Error). */
export function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; error?: string } | undefined
    if (data?.message) return data.message
    if (data?.error) return data.error
    if (err.message) return err.message
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}
