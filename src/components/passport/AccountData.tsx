import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount } from "@/lib/account.functions";
import { readPassport } from "@/lib/passport";

const CONFIRM_WORD = "APAGAR";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (e) {
      if ((e as DOMException).name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}

/** "Os teus dados": descarregar uma cópia e apagar a conta. */
export function AccountData({
  account,
  isAdmin,
}: {
  account: { email: string; name?: string };
  isAdmin: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [word, setWord] = useState("");
  const [error, setError] = useState("");
  const remove = useServerFn(deleteMyAccount);

  const del = useMutation({
    mutationFn: () => remove(),
    onSuccess: async (res) => {
      if (!res.ok) {
        setError(res.error ?? "Não conseguimos apagar a conta.");
        return;
      }
      await supabase.auth.signOut({ scope: "local" }).catch(() => {});
      try {
        for (const k of Object.keys(window.localStorage)) if (k.startsWith("opostal:")) window.localStorage.removeItem(k);
        window.sessionStorage.removeItem("opostal:next");
      } catch {
        /* ignora */
      }
      window.location.href = "/?conta=apagada";
    },
    onError: () => setError("Não conseguimos apagar a conta. Tenta outra vez ou escreve para contacto@opostal.pt."),
  });

  const download = () => {
    const copy = {
      exportado_em: new Date().toISOString(),
      conta: { email: account.email, nome: account.name ?? null },
      passaporte: readPassport(),
    };
    void deliverFile(
      new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" }),
      "o-postal-os-meus-dados.json",
    );
  };

  const link = "min-h-[44px] text-left text-sm text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold";

  return (
    <details className="group mt-4 border-b border-gold/15 pb-4">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-[11px] uppercase tracking-[0.3em] text-cream/60 hover:text-cream [&::-webkit-details-marker]:hidden">
        Os teus dados
        <span aria-hidden className="font-serif text-lg text-gold transition-transform group-open:rotate-45">+</span>
      </summary>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream/70">
        Guardamos o teu email, o nome da conta e o passaporte: carimbos, datas, fotografias e legendas. Mais nada.{" "}
        <Link to="/privacidade" className="text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold">
          Privacidade e dados
        </Link>
      </p>
      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:gap-8">
        <button type="button" onClick={download} className={link}>
          Descarregar os meus dados
        </button>
        {!isAdmin && !confirming && (
          <button type="button" onClick={() => setConfirming(true)} className="min-h-[44px] text-left text-sm text-terracotta underline decoration-terracotta/40 underline-offset-4 hover:decoration-terracotta">
            Apagar a minha conta
          </button>
        )}
      </div>
      {confirming && (
        <form
          className="mt-4 max-w-md border-l-2 border-terracotta/70 pl-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            if (word.trim().toUpperCase() === CONFIRM_WORD) del.mutate();
          }}
        >
          <p className="text-sm leading-relaxed text-cream/85">
            Apagar a conta apaga também todos os carimbos, fotografias e legendas. Não dá para voltar atrás.
          </p>
          <label htmlFor="apagar-conta" className="mt-3 block text-[11px] uppercase tracking-[0.2em] text-cream/60">
            Escreve {CONFIRM_WORD} para confirmar
          </label>
          <input
            id="apagar-conta"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            className="mt-2 min-h-[48px] w-full border border-gold/30 bg-transparent px-3 text-base text-cream focus-visible:border-gold focus-visible:outline-none"
          />
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
            <button
              type="submit"
              disabled={del.isPending || word.trim().toUpperCase() !== CONFIRM_WORD}
              className="min-h-[48px] border border-terracotta/70 px-5 font-serif text-lg italic text-terracotta hover:border-terracotta disabled:opacity-40"
            >
              {del.isPending ? "A apagar…" : "Apagar tudo"}
            </button>
            <button type="button" onClick={() => { setConfirming(false); setWord(""); setError(""); }} className="min-h-[48px] text-sm text-cream/60 underline decoration-gold/40 underline-offset-4 hover:text-cream">
              Cancelar
            </button>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-terracotta">{error}</p>}
        </form>
      )}
    </details>
  );
}
