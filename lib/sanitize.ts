/** Remove tags, angle brackets, and control characters. Keeps length decisions to validation. */
export function stripUnsafe(value: string): string {
  return value
    .replace(/\r\n|[\r\n]/g, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "");
}

export function stripTags(value: string): string {
  return value.replace(/<[^>]*>/g, "").replace(/[<>]/g, "");
}
