import { Link } from "@tanstack/react-router";
import logo from "@/assets/bom-jesus-logo.webp.asset.json";

export function BrandHeader({ back }: { back?: boolean }) {
  return (
    <header className="flex items-center justify-between px-6 pt-8 pb-2">
      <Link to="/" className="block">
        <img src={logo.url} alt="Barbearia Bom Jesus" className="h-20 w-auto" />
      </Link>
      {back ? (
        <Link
          to="/"
          className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent"
        >
          Voltar
        </Link>
      ) : null}
    </header>
  );
}
