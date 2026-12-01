import { useEffect, useState } from "react";
import { Check, Loader2, Sun } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { RECESS_DATES } from "@/lib/recess";

export function RecessDays({ barberId }: { barberId: string }) {
  const [dates, setDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    async function load() {
      const [rows, permission] = await Promise.all([
        supabase.from("barber_recess_days").select("recess_date").eq("barber_id", barberId),
        supabase.rpc("can_manage_barber_recess", { _barber_id: barberId }),
      ]);
      if (!active) return;
      setFailed(!!rows.error || !!permission.error);
      setDates((rows.data ?? []).map((r) => r.recess_date));
      setAllowed(permission.data === true);
      setLoading(false);
    }
    void load();
    const channel = supabase.channel(`recess-admin-${barberId}-${Math.random()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "barber_recess_days" }, () => void load())
      .subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [barberId]);

  async function toggle(date: string) {
    if (!allowed || saving) return;
    setSaving(date);
    try {
      const selected = dates.includes(date);
      const { error } = selected
        ? await supabase.from("barber_recess_days").delete().eq("barber_id", barberId).eq("recess_date", date)
        : await supabase.from("barber_recess_days").insert({ barber_id: barberId, recess_date: date });
      if (error) {
        toast.error(error.code === "23505" ? "Este dia possui agendamentos. Reagende ou cancele antes de marcar recesso." : "Não foi possível salvar o recesso.");
        return;
      }
      setDates((prev) => selected ? prev.filter((d) => d !== date) : [...prev, date]);
      toast.success(selected ? "Recesso removido deste dia." : "Dia marcado como recesso.");
    } catch {
      toast.error("Não foi possível salvar o recesso. Tente novamente.");
    } finally { setSaving(null); }
  }

  return <section className="space-y-3 border-b border-border pb-5">
    <h2 className="flex items-center gap-2 text-base font-semibold"><Sun className="h-4 w-4 text-gold" /> Recesso de fim de ano</h2>
    <p className="text-xs text-muted-foreground">20 a 31 de dezembro · Retorno em 3 de janeiro</p>
    {loading ? <p className="text-sm text-muted-foreground">Carregando recesso…</p> : failed ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar o recesso.</p> : <>
      {!allowed ? <p className="text-xs text-muted-foreground">Somente o responsável por esta agenda pode alterar o recesso.</p> : null}
      <div className="grid grid-cols-3 gap-2">
        {RECESS_DATES.map((date) => {
          const selected = dates.includes(date);
          return <Button key={date} variant={selected ? "default" : "outline"} disabled={!allowed || !!saving} aria-pressed={selected} aria-label={`${selected ? "Liberar" : "Recesso"} ${date.slice(8)}/12`} onClick={() => void toggle(date)} className="h-16 flex-col gap-1 px-1">
            <span className="flex items-center gap-1">{saving === date ? <Loader2 className="h-3 w-3 animate-spin" /> : selected ? <Check className="h-3 w-3" /> : null}{date.slice(8)}/12</span>
            <span className="text-[10px]">{selected ? "Recesso" : "Não marcado"}</span>
          </Button>;
        })}
      </div>
    </>}
  </section>;
}