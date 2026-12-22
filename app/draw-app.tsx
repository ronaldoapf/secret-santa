"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  isToken,
  decodeLink,
  DRAW_NAME_LIMIT,
  validEventDate,
  normalizeGiftValue,
} from "./game";
import { Reveal } from "./reveal";
import { useRevelations } from "./use-revelations";
import { legacyProof } from "./legacy-proof";
import { Gift, Logo } from "./art";

type Details = { eventDate?: string; giftValue?: string };
type Game = Details & {
  drawName: string;
  names: string[];
  links?: string[];
  organizerToken?: string;
};
type ShareProps = { drawName: string; name: string; url: string };
function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function Screen({
  title,
  description,
  note,
  children,
}: {
  title: string;
  description: string;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <section>
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
      {children && <article>{children}</article>}
      {note && (
        <footer>
          <Icon path="M6 10V7a6 6 0 0 1 12 0v3M4 10h16v12H4zM12 15v2" />
          {note}
        </footer>
      )}
    </>
  );
}

const suggestions = [
  "Natal em família",
  "Amigos do trabalho",
  "Turma da faculdade",
  "Amigo chocolate",
  "Festa da firma",
  "Entre amigos",
];
const steps = ["Nome", "Detalhes", "Participantes"];

function EventDetails({ eventDate, giftValue }: Details) {
  if (!eventDate && !giftValue) return null;
  return (
    <dl className="details">
      {eventDate && (
        <div>
          <dt>Data do encontro</dt>
          <dd>
            <time dateTime={eventDate}>
              {eventDate.split("-").reverse().join("/")}
            </time>
          </dd>
        </div>
      )}
      {giftValue && (
        <div>
          <dt>Presente sugerido</dt>
          <dd>
            {Number(giftValue.replace(",", ".")).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </dd>
        </div>
      )}
    </dl>
  );
}

function Setup({ game, save }: { game: Game; save: (game: Game) => void }) {
  const { drawName, eventDate = "", giftValue = "" } = game;
  const [step, setStep] = useState(0);
  const validDetails =
    validEventDate(eventDate) && !!normalizeGiftValue(giftValue);
  const nextDisabled = step === 0 ? !drawName.trim() : !validDetails;
  const update = (changes: Partial<Game>) => save({ ...game, ...changes });
  const back = () => setStep(step - 1);
  return (
    <Screen
      title="Amigo Oculto"
      description={
        [
          "Escolha uma ideia ou crie um nome para o seu grupo.",
          "Combine a data do encontro e o valor do presente.",
          "Adicione quem vai participar e confira os detalhes.",
        ][step]
      }
      note="Sem login. Cada pessoa recebe um link individual."
    >
      <ol className="steps" aria-label="Etapas do sorteio">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className={index <= step ? "active" : ""}
          >
            <span>{index < step ? "✓" : index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      {step === 2 ? (
        <>
          <h2 className="draw-title">{drawName}</h2>
          <EventDetails eventDate={eventDate} giftValue={giftValue} />
          <Participants game={game} save={save} back={back} />
        </>
      ) : (
        <form
          className="wizard"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nextDisabled) setStep(step + 1);
          }}
        >
          {step === 0 ? (
            <>
              <label className="draw-label" htmlFor="draw-name">
                Nome do amigo secreto
              </label>
              <input
                id="draw-name"
                placeholder="Digite o nome do grupo"
                value={drawName}
                maxLength={DRAW_NAME_LIMIT}
                required
                onChange={(e) => update({ drawName: e.target.value })}
              />
              <div
                className="suggestions"
                role="group"
                aria-label="Ideias de nomes"
              >
                {suggestions.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    aria-pressed={drawName === idea}
                    onClick={() => update({ drawName: idea })}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <label className="draw-label" htmlFor="event-date">
                Data do amigo secreto
              </label>
              <input
                id="event-date"
                type="date"
                required
                value={eventDate}
                onChange={(e) => update({ eventDate: e.target.value })}
              />
              <label className="draw-label" htmlFor="gift-value">
                Valor sugerido para o presente
              </label>
              <div className="money">
                <span>R$</span>
                <input
                  id="gift-value"
                  inputMode="decimal"
                  placeholder="50,00"
                  value={giftValue}
                  required
                  onChange={(e) => update({ giftValue: e.target.value })}
                />
              </div>
              {giftValue && !normalizeGiftValue(giftValue) && (
                <small role="alert">
                  Informe um valor entre R$ 0,01 e R$ 99.999.999,99, sem
                  separador de milhar.
                </small>
              )}
            </>
          )}
          <div className="actions">
            {step > 0 && (
              <button type="button" onClick={back}>
                Voltar
              </button>
            )}
            <button className="primary" disabled={nextDisabled}>
              Continuar <Icon path="M4 12h16m-7-7 7 7-7 7" />
            </button>
          </div>
        </form>
      )}
    </Screen>
  );
}

function Participants({
  game,
  save,
  back,
}: {
  game: Game;
  save: (game: Game) => void;
  back: () => void;
}) {
  const { names } = game;
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(startDraw: boolean) {
    if (pending) return;
    const field = input.current;
    if (!field) return;
    const name = field.value.trim().replace(/\s+/g, " ").normalize();
    if (
      (!name && !startDraw) ||
      names.some((n) => n.toLowerCase() === name.toLowerCase())
    ) {
      setError(
        name
          ? "Nome repetido. Use um sobrenome ou apelido."
          : "Digite um nome.",
      );
      field.select();
      return;
    }
    const next = name ? [...names, name] : names;
    if (startDraw) {
      setPending(true);
      setError("");
      try {
        const response = await fetch("/api/draws", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...game, names: next }),
        });
        if (!response.ok) throw new Error();
        save(await response.json());
      } catch {
        setError("Não foi possível salvar o sorteio. Tente novamente.");
      } finally {
        setPending(false);
      }
      return;
    }
    setError("");
    save({ ...game, names: next });
    field.value = "";
    field.focus();
    requestAnimationFrame(() =>
      list.current?.lastElementChild?.scrollIntoView({ block: "nearest" }),
    );
  }
  return (
    <>
      <div className="row">
        <h2>Participantes</h2>
        <span className="count">{names.length}</span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(false);
        }}
      >
        <input
          ref={input}
          disabled={pending}
          aria-label="Nome do participante"
          maxLength={50}
          placeholder="Digite um nome"
          autoComplete="off"
          required
        />
        <button disabled={pending}>＋ Adicionar</button>
      </form>
      <small role="status">
        {error || (names.length < 3 && "Adicione pelo menos 3 participantes.")}
      </small>
      <ul ref={list} className="participant-chips" aria-label="Participantes">
        {names.map((name) => (
          <li key={name}>
            <span>{name}</span>
            <button
              className="remove"
              disabled={pending}
              aria-label={"Remover " + name}
              onClick={() => {
                setError("");
                save({ ...game, names: names.filter((n) => n !== name) });
              }}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="actions">
        <button disabled={pending} onClick={back}>
          Voltar
        </button>
        <button
          className="primary"
          disabled={pending || names.length < 3}
          onClick={() => submit(true)}
        >
          <Icon path="M3 5h3c5 0 7 14 12 14h3m-4-4 4 4-4 4M3 19h3q2 0 4-4m4-7q2-3 4-3h3m-4-4 4 4-4 4" />
          {pending ? "Sorteando…" : "Sortear amigos"}
        </button>
      </div>
    </>
  );
}

function ShareLink({ drawName, name, url }: ShareProps) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  const message = `${name}, descubra quem você tirou em “${drawName}”! 🎁 ${url}`;
  return (
    <>
      <h2>Link de {name}</h2>
      <p>Compartilhe só com essa pessoa.</p>
      <button
        className="primary"
        onClick={() =>
          window.open(
            "https://wa.me/?text=" + encodeURIComponent(message),
            "_blank",
            "noopener",
          )
        }
      >
        Enviar pelo WhatsApp
      </button>
      <button className="secondary" onClick={copy}>
        {status === "copied" ? "Link copiado!" : "Copiar link"}
      </button>
      {status === "manual" && (
        <textarea
          aria-label="Link individual"
          readOnly
          value={url}
          ref={(field) => {
            field?.select();
          }}
        />
      )}
    </>
  );
}

const organizerPrefix = "organizador/";

function shareUrl(fragment: string) {
  const url = new URL(window.location.pathname, window.location.origin);
  const lanIp = process.env.NEXT_PUBLIC_LAN_IP;
  if (lanIp && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    url.hostname = lanIp;
  }
  url.hash = fragment;
  return url.href;
}

function OrganizerLink({
  token,
  open,
}: {
  token: string;
  open: Actions["open"];
}) {
  const url = shareUrl(organizerPrefix + token);
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <aside className="organizer-link">
      <h3>Seu link de organizador</h3>
      <p>
        Guarde este link em particular. Quem o tiver poderá acompanhar as
        revelações e abrir todos os convites.
      </p>
      <div className="organizer-actions">
        <button onClick={copy}>
          <Icon path="M8 8h12v13H8zM4 16H3V3h12v1" />
          {status === "copied" ? "Link copiado!" : "Copiar link do organizador"}
        </button>
        <button
          aria-label="QR Code do organizador"
          onClick={() =>
            open(
              <>
                <h2>QR Code do organizador</h2>
                <QRCodeSVG
                  value={url}
                  size={320}
                  level="M"
                  marginSize={4}
                  title="Abrir painel do organizador"
                />
                <p>
                  {process.env.NEXT_PUBLIC_LAN_IP
                    ? "Conecte o celular ao mesmo Wi-Fi e aponte a câmera para o código."
                    : "Aponte a câmera do celular para o código."}
                </p>
                <p>
                  Guarde este código em particular. Ele dá acesso a todos os
                  convites.
                </p>
              </>,
            )
          }
        >
          <Icon path="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM21 15v3m-6 3h6" />
          QR Code
        </button>
      </div>
      {status === "manual" && (
        <input
          aria-label="Link do organizador"
          value={url}
          readOnly
          ref={(field) => field?.select()}
        />
      )}
    </aside>
  );
}

type Panel = Game & { links: string[] };
type Actions = {
  open: (content: React.ReactNode) => void;
  restart: (names: string[]) => void;
};

function Organizer({ token, ...actions }: Actions & { token: string }) {
  const [game, setGame] = useState<Panel>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/draws/organizer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ organizerToken: token }),
          signal: controller.signal,
        });
        if (response.status === 404 || response.status === 400) {
          setError("Link do organizador inválido.");
          return;
        }
        if (!response.ok) throw new Error();
        setGame({ ...(await response.json()), organizerToken: token });
      } catch {
        if (!controller.signal.aborted)
          setError(
            "Não foi possível carregar o painel. Recarregue a página para tentar novamente.",
          );
      }
    }
    load();
    return () => controller.abort();
  }, [token]);
  if (error)
    return <Screen title="Painel do organizador" description={error} />;
  if (!game) return <p role="status">Carregando painel…</p>;
  return <Results game={game} {...actions} />;
}

function Results({ game, open, restart }: Actions & { game: Panel }) {
  const { statuses, failed } = useRevelations(
    game.organizerToken,
    game.names.length,
  );
  const revealed = statuses?.size;
  const supported = game.links.every(isToken);
  return (
    <Screen
      title="Sorteio realizado!"
      description="Envie cada link em particular ou mostre o QR Code para quem estiver por perto."
      note="Qualquer pessoa com o link pode ver o resultado."
    >
      <h2 className="draw-title">{game.drawName}</h2>
      <EventDetails {...game} />
      {game.organizerToken && (
        <OrganizerLink token={game.organizerToken} open={open} />
      )}
      <div className="reveal-progress" role="status">
        {!supported ? (
          "Acompanhamento indisponível para convites antigos."
        ) : !game.organizerToken ? (
          "Painel indisponível. Recarregue a página para tentar novamente."
        ) : failed ? (
          "Não foi possível atualizar as revelações. Tentando novamente…"
        ) : statuses ? (
          <>
            <strong>Revelações</strong>
            <span className="count">
              {revealed} de {game.names.length}
            </span>
          </>
        ) : (
          "Consultando revelações…"
        )}
      </div>
      <ul>
        {game.names.map((name, index) => {
          const url = shareUrl(game.links[index]);
          return (
            <li key={name}>
              <span>
                {name}
                {statuses && (
                  <small
                    className={
                      statuses.has(name)
                        ? "reveal-state revealed"
                        : "reveal-state"
                    }
                  >
                    {statuses.has(name) ? "✓ Já revelou" : "Pendente"}
                  </small>
                )}
              </span>
              <button
                onClick={() =>
                  open(
                    <>
                      <h2>{name}</h2>
                      <QRCodeSVG
                        value={url}
                        size={320}
                        level="M"
                        marginSize={4}
                      />
                      <p>Aponte a câmera do celular para abrir seu link.</p>
                    </>,
                  )
                }
              >
                QR Code
              </button>
              <button
                onClick={() =>
                  open(
                    <ShareLink
                      drawName={game.drawName}
                      name={name}
                      url={url}
                    />,
                  )
                }
              >
                Enviar link
              </button>
            </li>
          );
        })}
      </ul>
      <button
        className="primary"
        onClick={() =>
          open(
            <>
              <h2>Novo sorteio?</h2>
              <p>
                Os links antigos continuarão funcionando, mas sairão desta
                lista.
              </p>
              <button className="primary" onClick={() => restart(game.names)}>
                Reutilizar nomes
              </button>
              <button className="secondary" onClick={() => restart([])}>
                Começar do zero
              </button>
            </>,
          )
        }
      >
        Novo sorteio
      </button>
    </Screen>
  );
}

function Invitation({ token }: { token: string }) {
  const [details, setDetails] = useState<Details>({});
  const [drawName, setDrawName] = useState("");
  const [pair, setPair] = useState<[string, string] | null | undefined>(() =>
    isToken(token) ? undefined : decodeLink(token),
  );
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!isToken(token)) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
          signal: controller.signal,
        });
        if (response.status === 404) {
          setPair(null);
          return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        setDrawName(data.drawName);
        setDetails({ eventDate: data.eventDate, giftValue: data.giftValue });
        setPair([data.name, data.recipient]);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    load();
    return () => controller.abort();
  }, [token]);
  if (failed)
    return (
      <Screen
        title="Convite indisponível"
        description="Não foi possível consultar o sorteio. Recarregue a página para tentar novamente."
      />
    );
  if (pair === undefined) return <p role="status">Carregando convite…</p>;
  if (!pair)
    return (
      <Screen
        title="Link inválido"
        description="Peça o link completo a quem fez o sorteio."
      />
    );
  return (
    <Screen
      title={"Olá, " + pair[0] + "!"}
      description="Confira se ninguém está olhando antes de revelar."
      note="Guarde este link para consultar de novo."
    >
      {drawName && <h2 className="draw-title">{drawName}</h2>}
      <EventDetails {...details} />
      <h2>Quem você tirou?</h2>
      <Reveal token={token} name={pair[1]} />
    </Screen>
  );
}

function Help() {
  return (
    <>
      <h2>Como funciona</h2>
      <p>
        1. Escolha o nome, a data e o valor sugerido para o presente. Adicione
        pelo menos três pessoas.
      </p>
      <p>
        2. Sorteie uma vez. Cada pessoa tira outra e recebe um presente de
        alguém.
      </p>
      <p>
        3. Envie cada link em uma conversa privada ou mostre o QR Code
        individual. Quem tiver o link pode revelar o resultado quantas vezes
        quiser.
      </p>
    </>
  );
}

export default function DrawApp() {
  const [game, setGame] = useState<Game | null>(null);
  const [token, setToken] = useState("");
  const [warning, setWarning] = useState(false);
  const [modal, setModal] = useState<React.ReactNode>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let controller: AbortController | undefined;
    async function load() {
      controller?.abort();
      dialog.current?.close();
      setToken(location.hash.slice(1));
      if (location.hash) return;
      try {
        const saved = JSON.parse(localStorage.getItem("amigo") ?? "null");
        if (
          Array.isArray(saved?.names) &&
          saved.names.every((n: unknown) => typeof n === "string") &&
          (!saved.links ||
            (Array.isArray(saved.links) &&
              saved.links.length === saved.names.length &&
              saved.links.every(
                (link: unknown) =>
                  isToken(link) ||
                  (typeof link === "string" && decodeLink(link)),
              )))
        ) {
          if (
            !saved.organizerToken &&
            saved.links?.length >= 3 &&
            saved.links.every(isToken)
          ) {
            controller = new AbortController();
            const { signal } = controller;
            try {
              const proof = await legacyProof(saved.links);
              const response = await fetch("/api/draws/recover", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: saved.links[0], proof }),
                signal,
              });
              if (response.ok) {
                const { organizerToken } = await response.json();
                if (signal.aborted) return;
                saved.organizerToken = organizerToken;
                localStorage.setItem("amigo", JSON.stringify(saved));
              }
            } catch {
              // Os convites salvos continuam acessíveis mesmo sem o servidor.
            }
            if (signal.aborted) return;
          }
          setGame({
            ...saved,
            drawName:
              typeof saved.drawName === "string"
                ? saved.drawName
                : saved.links
                  ? "Amigo Oculto"
                  : "",
          });
          return;
        }
      } catch {
        setWarning(true);
      }
      setGame({ drawName: "", names: [] });
    }
    load();
    window.addEventListener("hashchange", load);
    return () => {
      controller?.abort();
      window.removeEventListener("hashchange", load);
    };
  }, []);
  function save(next: Game) {
    setGame(next);
    try {
      localStorage.setItem("amigo", JSON.stringify(next));
      setWarning(false);
    } catch {
      setWarning(true);
    }
  }
  function open(content: React.ReactNode) {
    setModal(content);
    dialog.current?.showModal();
  }
  function restart(names: string[]) {
    dialog.current?.close();
    save({ drawName: "", names });
    if (window.location.pathname === "/") {
      window.location.replace("/sorteio");
      return;
    }
    if (token) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
      setToken("");
    }
  }
  return (
    <>
      <header>
        <Link href="/">
          <Logo />
          Amigo Oculto
        </Link>
        <button id="help" onClick={() => open(<Help />)}>
          <b>?</b> Como funciona
        </button>
      </header>
      <main className="reveal-stage">
        <Gift />
        {token.startsWith(organizerPrefix) ? (
          <Organizer
            key={token}
            token={token.slice(organizerPrefix.length)}
            open={open}
            restart={restart}
          />
        ) : token ? (
          <Invitation key={token} token={token} />
        ) : game?.links ? (
          <Results
            game={{ ...game, links: game.links }}
            open={open}
            restart={restart}
          />
        ) : (
          game && <Setup game={game} save={save} />
        )}
        {warning && !token && (
          <p role="alert">Sem armazenamento. Mantenha esta página aberta.</p>
        )}
      </main>
      <dialog ref={dialog} onClose={() => setModal(null)}>
        <button
          id="close"
          aria-label="Fechar"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        {modal}
      </dialog>
    </>
  );
}
