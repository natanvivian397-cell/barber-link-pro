import { initializeApp, getApps } from "firebase/app";
import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import { supabase } from "@/integrations/supabase/client";

const appId = import.meta.env['VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID'] as string | undefined;
const vapidKey = import.meta.env['VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY'] as string | undefined;
const firebaseConfig = {
  apiKey: (import.meta.env['VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY'] as string) ?? "",
  projectId: (import.meta.env['VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID'] as string) ?? "",
  appId: appId ?? "",
  messagingSenderId: appId?.split(":")[1] ?? "",
};

export type PushStatus = "registered" | "not-configured" | "unsupported" | "open-in-new-tab" | "denied" | "error";
export type PushResult = { status: PushStatus; message: string };

const messages: Record<PushStatus, string> = {
  registered: "Avisos ativados neste celular. Você receberá os novos agendamentos destinados à sua conta.",
  "not-configured": "Atualize a conexão do Firebase e selecione Include web push para ativar os avisos.",
  unsupported: "No iPhone, adicione o painel à Tela de Início pelo Safari e abra pelo ícone. No Android, use Chrome atualizado.",
  "open-in-new-tab": "Abra o painel em uma aba própria ou no aplicativo instalado para ativar os avisos.",
  denied: "Notificações bloqueadas. Permita os avisos nas configurações deste site no navegador e tente novamente.",
  error: "Não foi possível conectar os avisos. Verifique a internet e tente novamente.",
};

function result(status: PushStatus): PushResult { return { status, message: messages[status] }; }

export async function listenForPush(receive: (title: string, body: string) => void) {
  if (!firebaseConfig.apiKey || typeof Notification === "undefined" || Notification.permission !== "granted" || !(await isSupported())) return () => {};
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return onMessage(getMessaging(app), (payload) => receive(payload.notification?.title ?? "Novo agendamento", payload.notification?.body ?? ""));
}

// Call from a click handler.
export async function enablePush(): Promise<PushResult> {
  try {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !appId || !vapidKey || !firebaseConfig.messagingSenderId) return result("not-configured");
  if (window.top !== window.self) return result("open-in-new-tab");
  if (!("Notification" in window) || !(await isSupported())) return result("unsupported");
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { status: "error", message: "Entre novamente na sua conta do painel antes de ativar os avisos." };
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return result("denied");
  const query = new URLSearchParams(firebaseConfig).toString();
  const reg = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${query}`);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const token = await getToken(getMessaging(app), { vapidKey, serviceWorkerRegistration: reg });
  if (!token) return result("error");
  const { error } = await supabase.rpc("register_push_device", { _token: token });
  if (error) return { status: "error", message: error.code === "42501" ? "Esta conta não tem acesso aos avisos do painel. Entre com o e-mail autorizado do barbeiro." : "Não foi possível salvar este celular para receber avisos. Tente novamente." };
  return result("registered");
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (code.includes("permission")) return result("denied");
    if (code.includes("unsupported")) return result("unsupported");
    return { status: "error", message: code.includes("token-subscribe") ? "O serviço de avisos recusou o cadastro deste celular. Confira a configuração web do Firebase." : code.includes("service-worker") ? "Não foi possível preparar os avisos. Feche o painel, abra novamente e tente ativar." : messages.error };
  }
}
