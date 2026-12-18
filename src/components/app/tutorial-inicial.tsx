import { createClient } from "@/lib/supabase/server";
import { Tutorial } from "./tutorial";

/** Mostra o tutorial sozinho só para quem ainda não viu (marcado na conta do usuário). */
export async function TutorialInicial() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const meta = data?.claims?.user_metadata as { tutorial_visto?: boolean } | undefined;
  return <Tutorial abrirSozinho={Boolean(data?.claims) && !meta?.tutorial_visto} />;
}
