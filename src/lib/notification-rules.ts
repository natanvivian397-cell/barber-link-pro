const RECIPIENTS_BY_BARBER: Record<string, string[]> = {
  JUNIOR: ["juniorjosias2018@gmail.com"],
  DOUGLAS: ["douglasmachadodigao@gmail.com"],
};
const ALL_BOOKINGS_RECIPIENTS = ["natanvivian39@gmail.com"];
export const PANEL_NOTIFICATION_URL = "https://bomjesus-bookings.lovable.app/admin";

export function recipientsFor(barberName: string): string[] {
  const key = barberName.trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return [...new Set([...(RECIPIENTS_BY_BARBER[key] ?? []), ...ALL_BOOKINGS_RECIPIENTS])];
}

export function isStalePushToken(body: string): boolean {
  try {
    const response = JSON.parse(body) as { error?: { details?: { errorCode?: string }[] } };
    return response.error?.details?.some((detail) => detail.errorCode === "UNREGISTERED") ?? false;
  } catch { return false; }
}