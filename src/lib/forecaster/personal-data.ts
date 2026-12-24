const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const ISO_TIME = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?/g;
const PHONE = /(?:\+?\d[\s().-]*){10,}/;

export function containsPersonalData(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value === "string") {
    if (EMAIL.test(value)) return true;
    const withoutTimes = value.replace(ISO_TIME, "");
    return PHONE.test(withoutTimes);
  }
  if (Array.isArray(value)) return value.some((item) => containsPersonalData(item));
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((item) => containsPersonalData(item));
  }
  return false;
}
