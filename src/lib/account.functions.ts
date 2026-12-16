import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type DeleteAccountResult = { ok: boolean; error?: string };

// Apaga a conta de quem chama: passaporte (carimbos e fotografias), perfil e início de sessão.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DeleteAccountResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    // A conta de admin gere o site; não se apaga a partir daqui.
    if (isAdmin) return { ok: false, error: "A conta de administração não pode ser apagada aqui." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: passportError } = await supabaseAdmin
      .from("passports")
      .delete()
      .eq("user_id", context.userId);
    if (passportError) {
      console.error("delete account: passport", passportError.message);
      return { ok: false, error: "Não conseguimos apagar o passaporte. Tenta outra vez." };
    }
    // Perfil, permissões e acessos saem com a conta (ligados a ela na base de dados).
    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (error) {
      console.error("delete account: user", error.message);
      return { ok: false, error: "Não conseguimos apagar a conta. Tenta outra vez ou escreve-nos." };
    }
    return { ok: true };
  });
