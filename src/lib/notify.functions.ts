import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { recipientsFor, isStalePushToken, PANEL_NOTIFICATION_URL } from "./notification-rules";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";

export const notifyNewBooking = createServerFn({ method: "POST" })
  .inputValidator((input: { bookingId: string }) => {
    if (!/^[0-9a-f-]{36}$/i.test(input?.bookingId ?? "")) throw new Error("Invalid booking");
    return input;
  })
  .handler(async ({ data }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const fcmKey = process.env["FIREBASE_MESSAGING_API_KEY"];
    if (!lovableKey || !fcmKey) return { sent: 0 };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: b } = await supabaseAdmin
      .from("bookings")
      .select("id, created_at, customer_name, service_name, booking_date, booking_time, barbers(name)")
      .eq("id", data.bookingId)
      .maybeSingle();
    // Only notify for bookings created in the last 2 minutes (prevents replays).
    if (!b || Date.now() - new Date(b.created_at).getTime() > 120_000) return { sent: 0 };
    const barberName = (b.barbers as { name: string } | null)?.name ?? "";
    const { data: tokens, error: tokenError } = await supabaseAdmin.from("push_tokens").select("token").in("email", recipientsFor(barberName)).order("created_at", { ascending: false }).limit(100);
    if (tokenError) throw new Error("Não foi possível consultar os celulares para avisar.");
    const [y, m, d] = b.booking_date.split("-");
    let sent = 0;
    for (const { token } of tokens ?? []) {
      const res = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": fcmKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            token,
            notification: {
              title: `Novo agendamento — ${barberName}`,
              body: `${b.customer_name} · ${b.service_name} · ${d}/${m} às ${b.booking_time.slice(0, 5)}`,
            },
            webpush: {
              fcm_options: { link: PANEL_NOTIFICATION_URL },
              notification: { icon: "/icon-192.png", badge: "/icon-192.png", tag: `booking-${b.id}` },
            },
          },
        }),
      });
      if (res.ok) sent++;
      else {
        const body = await res.text();
        console.error(`FCM send failed [${res.status}]: ${body}`);
        if (isStalePushToken(body)) await supabaseAdmin.from("push_tokens").delete().eq("token", token);
      }
    }
    return { sent };
  });

export const testPushNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error: permissionError } = await context.supabase.rpc("is_barber_link_admin");
    if (permissionError || !allowed) throw new Error("Esta conta não tem acesso aos avisos do painel.");
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const fcmKey = process.env["FIREBASE_MESSAGING_API_KEY"];
    if (!lovableKey || !fcmKey) throw new Error("Firebase não configurado para enviar avisos.");
    const { data: devices, error } = await context.supabase.from("push_tokens").select("token").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(20);
    if (error) throw new Error("Não foi possível consultar seus celulares.");
    if (!devices?.length) throw new Error("Ative os avisos neste celular antes de testar.");
    let sent = 0;
    for (const { token } of devices) {
      const response = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": fcmKey, "Content-Type": "application/json" },
        body: JSON.stringify({ message: {
          token,
          notification: { title: "Barbearia Bom Jesus", body: "Avisos funcionando! Os novos agendamentos da sua agenda chegarão aqui." },
          webpush: { fcm_options: { link: PANEL_NOTIFICATION_URL }, notification: { icon: "/icon-192.png", tag: "push-test" } },
        } }),
      });
      if (!response.ok) {
        const body = await response.text();
        console.error(`FCM test failed [${response.status}]: ${body}`);
        if (isStalePushToken(body)) {
          await context.supabase.from("push_tokens").delete().eq("token", token);
          continue;
        }
        throw new Error(`Firebase recusou o envio [${response.status}]: ${body}`);
      }
      sent++;
    }
    if (!sent) throw new Error("O cadastro deste celular expirou. Ative os avisos novamente.");
    return { sent };
  });
