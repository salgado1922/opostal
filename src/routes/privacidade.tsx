import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";

const TITLE = "Privacidade e dados | O Postal";
const DESCRIPTION =
  "O que O Postal guarda sobre ti, para que serve, quem mais recebe dados e como descarregar ou apagar tudo.";
const UPDATED = "16 de dezembro de 2026";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://opostal.pt/privacidade" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "https://opostal.pt/privacidade" }],
  }),
  component: PrivacidadePage,
});

const ext = "text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="border-t border-border py-9 md:grid md:grid-cols-[14rem_1fr] md:gap-12 md:py-12"
    >
      <h2 id={id} className="font-serif text-2xl leading-tight text-cream md:text-3xl">
        {title}
      </h2>
      <div className="mt-4 max-w-2xl space-y-4 text-base leading-relaxed text-muted-foreground md:mt-0">
        {children}
      </div>
    </section>
  );
}

function PrivacidadePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <header className="mx-auto max-w-5xl px-5 pb-10 pt-28 md:px-8 md:pb-14 md:pt-36">
        <p className="mb-5 text-xs uppercase tracking-[0.2em] text-gold">Em letra legível</p>
        <h1 className="font-serif text-5xl leading-none sm:text-7xl">Privacidade e dados</h1>
        <p className="mt-6 max-w-2xl font-serif text-xl italic leading-relaxed text-cream/80 sm:text-2xl">
          Os guias leem-se sem conta e sem pedir nada. Só guardamos dados teus quando crias um
          passaporte ou nos escreves.
        </p>
        <p className="mt-6 text-xs uppercase tracking-[0.2em] text-cream/50">
          Atualizado a {UPDATED}
        </p>
      </header>

      <div className="mx-auto max-w-5xl px-5 pb-16 md:px-8">
        <Section id="quem" title="Quem trata os dados">
          <p>
            O Postal é escrito e gerido por Carlos Salgado. Para qualquer pergunta sobre os teus
            dados, escreve para{" "}
            <a href="mailto:contacto@opostal.pt" className={ext}>
              contacto@opostal.pt
            </a>
            .
          </p>
        </Section>

        <Section id="conta" title="Conta e passaporte">
          <p>
            A conta serve só para guardar o passaporte. Ao criá-la, guardamos o teu email e, se
            existir, o nome e a fotografia de perfil que a Google ou a Apple nos passam quando
            entras por elas.
          </p>
          <p>
            No passaporte ficam os carimbos (paragem, data e hora, e se foi confirmado no local), as
            fotografias que juntares e as legendas. Uma cópia fica também neste navegador, para o
            passaporte abrir depressa, e é apagada quando sais da conta.
          </p>
          <p>
            A localização é usada só no teu telemóvel, no momento de carimbar, para medir a
            distância à paragem. As coordenadas não são enviadas nem guardadas.
          </p>
          <p>
            Se pedires uma sugestão de legenda, essa fotografia é enviada a um modelo de
            inteligência artificial da OpenAI, através da Lovable, apenas para escrever a frase. Só
            acontece quando carregas nesse botão.
          </p>
          <p>
            O Carlos consegue ver e corrigir passaportes, para ajudar quando um carimbo falha.
            Ninguém mais tem acesso.
          </p>
        </Section>

        <Section id="pedidos" title="Pedidos e mensagens">
          <p>
            Num pedido de roteiro personalizado guardamos o que escreves no formulário: nome, email,
            destino, datas, orçamento, interesses e observações. Serve para preparar e entregar o
            roteiro. Para adiantar o rascunho, os dados da viagem são passados a um modelo de
            inteligência artificial; o roteiro é sempre revisto pelo Carlos antes de seguir.
          </p>
          <p>
            Se deixares o email para saber de novos guias, ou nos escreveres pelo formulário de
            contacto, guardamos essa mensagem para te responder.
          </p>
          <p>
            Estes formulários são entregues na nossa caixa de correio pelo Formspree, que recebe o
            conteúdo para o reencaminhar. Vê a{" "}
            <a
              href="https://formspree.io/legal/privacy-policy/"
              target="_blank"
              rel="noopener noreferrer"
              className={ext}
            >
              política de privacidade do Formspree
            </a>
            .
          </p>
        </Section>

        <Section id="visitas" title="Visitas ao site">
          <p>
            Contamos estatísticas básicas de visita para todos os visitantes: páginas visitadas,
            tempo na página, velocidade e erros. Não usa cookies e não te identifica. Regista também
            de onde vieste, o país, o navegador, o sistema operativo e o tipo de dispositivo.
          </p>
          <p>
            Registamos cliques em botões e ligações para todos os visitantes, exceto se o teu
            navegador enviar um sinal Global Privacy Control.
          </p>
          <p>
            Esta contagem não guarda nada no teu dispositivo, não conserva endereços IP e não
            reconhece quem volta. Os dados detalhados ficam 90 dias e os resumos diários um ano. A
            Lovable recolhe estes dados por nós. A{" "}
            <a
              href="https://lovable.dev/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className={ext}
            >
              política de privacidade da Lovable
            </a>{" "}
            explica como os trata.
          </p>
          <p>
            Além disso, contamos por dia quantas vezes cada guia é aberto e quantos cliques há nas
            ligações para o Booking. São totais, sem perfis de visitantes. Para não contar a mesma
            visita várias vezes, usamos por pouco tempo uma chave cifrada, calculada a partir do
            endereço IP e da data, que não permite chegar a ti.
          </p>
        </Section>

        <Section id="cookies" title="Cookies e navegador">
          <p>
            O nosso alojamento coloca um cookie estritamente necessário. Garante que todas as
            páginas que abres vêm da mesma versão do site. Não contém informação sobre ti e expira
            no máximo em 7 dias.
          </p>
          <p>
            Quando entras na conta, a sessão fica guardada no armazenamento deste navegador até
            saíres. Não usamos cookies de publicidade.
          </p>
          <p>
            Se ligares o som do carimbo no modo de rua, essa escolha fica guardada só neste
            navegador. A hora do teu dispositivo é lida para ajustar a luz da fotografia de capa e
            não é enviada nem guardada.
          </p>
        </Section>

        <Section id="terceiros" title="Outros serviços">
          <p>
            Lovable: alojamento do site, base de dados e contas. Google e Apple: só se escolheres
            entrar com uma dessas contas.
          </p>
          <p>
            Os tipos de letra vêm do Google Fonts, os mapas dos percursos do Google Maps, um vídeo
            no guia de Praga do YouTube e algumas fotografias do Unsplash e da Wikimedia. Ao abrir
            essas páginas, o teu navegador pede esses conteúdos diretamente a esses serviços, que
            aplicam as suas próprias políticas.
          </p>
          <p>
            Algumas ligações de reserva são de afiliado. Ao carregar numa, sais para o Booking.com
            através da rede CJ, que regista a origem da visita com os seus próprios meios. Nós não
            recebemos dados da tua reserva.
          </p>
        </Section>

        <Section id="tempo" title="Durante quanto tempo">
          <p>
            A conta e o passaporte ficam guardados enquanto a conta existir. Os pedidos de roteiro e
            as mensagens ficam até pedires que os apaguemos.
          </p>
        </Section>

        <Section id="direitos" title="O que podes fazer">
          <p>
            Na página do{" "}
            <Link to="/passaporte" className={ext}>
              passaporte
            </Link>
            , em «Os teus dados», podes descarregar uma cópia do que guardamos e apagar a conta.
            Apagar a conta remove de imediato o início de sessão, o perfil, os carimbos, as
            fotografias e as legendas.
          </p>
          <p>
            Para ver, corrigir ou apagar um pedido de roteiro, uma mensagem ou a subscrição de novos
            guias, escreve para{" "}
            <a href="mailto:contacto@opostal.pt" className={ext}>
              contacto@opostal.pt
            </a>
            . Podes também apresentar queixa à Comissão Nacional de Proteção de Dados (CNPD).
          </p>
        </Section>
      </div>
      <SiteFooter />
    </main>
  );
}
