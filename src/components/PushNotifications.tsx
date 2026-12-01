import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bell, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { enablePush, listenForPush, type PushResult } from "@/lib/push";
import { testPushNotification } from "@/lib/notify.functions";

export function PushNotifications() {
  const [state, setState] = useState<PushResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const sendTest = useServerFn(testPushNotification);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    void listenForPush((title, body) => toast.info(title, { description: body, duration: 10000 }))
      .then((stop) => { if (active) unsubscribe = stop; else stop(); })
      .catch(() => {});
    return () => { active = false; unsubscribe(); };
  }, [state?.status]);

  async function activate() {
    if (busy) return;
    setBusy(true);
    try { setState(await enablePush()); } finally { setBusy(false); }
  }

  async function test() {
    setTesting(true);
    try {
      const { sent } = await sendTest();
      toast.success(`Aviso de teste enviado para ${sent === 1 ? "seu celular" : "seus celulares"}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar o aviso de teste.");
    } finally { setTesting(false); }
  }

  return <section className="space-y-2 px-6 pt-4">
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={() => void activate()} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : <Bell />} {busy ? "Ativando…" : "Avisos"}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => void test()} disabled={testing || busy}>
        {testing ? <Loader2 className="animate-spin" /> : <Send />} Testar aviso
      </Button>
    </div>
    {state ? <p role="status" className={`text-xs ${state.status === "registered" ? "text-success" : "text-destructive"}`}>{state.message}</p> : null}
    {state?.status === "registered" ? <p className="text-xs text-muted-foreground">Para usar como aplicativo, instale o painel pelo menu do Chrome e ative os avisos pelo ícone instalado. O Android pode continuar identificando o Chrome nos avisos.</p> : null}
  </section>;
}