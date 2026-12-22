"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Reveal } from "./reveal";
import { Gift, Logo } from "./art";
import dynamic from "next/dynamic";
import styles from "./landing.module.css";

const DrawApp = dynamic(() => import("./draw-app"));

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("storage", update);
  window.addEventListener("pageshow", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("storage", update);
    window.removeEventListener("pageshow", update);
  };
}

function currentView() {
  // Convites e painéis criados antes da página inicial usam /#...
  if (
    !["", "#como-funciona", "#simular", "#duvidas", "#inicio"].includes(
      location.hash,
    )
  )
    return "invitation";
  try {
    const saved = JSON.parse(localStorage.getItem("amigo") ?? "null");
    if (saved?.links?.length) return "panel";
    if (saved?.drawName || saved?.names?.length) return "draft";
  } catch {
    // A página também funciona sem armazenamento local.
  }
  return "new";
}

const steps = [
  {
    title: "Combine os detalhes",
    text: "Dê um nome ao grupo, marque a data da troca e escolha o valor sugerido para o presente.",
    icon: (
      <>
        <rect x="4" y="7" width="24" height="21" rx="4" />
        <path d="M10 4v6m12-6v6M4 14h24M11 21l3 3 7-7" />
      </>
    ),
  },
  {
    title: "Sorteie os nomes",
    text: "Adicione pelo menos três pessoas. Cada uma tira um nome diferente e ninguém tira a si mesmo.",
    icon: (
      <path d="M3 8h4c8 0 10 16 18 16h4m-5-5 5 5-5 5M3 24h4q3 0 6-4m6-9q3-3 6-3h4m-5-5 5 5-5 5" />
    ),
  },
  {
    title: "Envie os convites",
    text: "Mande o link de cada pessoa em uma conversa privada ou mostre o QR Code para ela descobrir quem tirou.",
    icon: (
      <>
        <rect x="3" y="6" width="26" height="20" rx="4" />
        <path d="M4 9l10 8q2 2 4 0l10-8M4 24l8-8m8 0 8 8" />
      </>
    ),
  },
];

const questions = [
  [
    "Preciso criar uma conta?",
    "Não. Quem organiza só precisa dos nomes dos participantes. Cada pessoa abre o próprio convite sem fazer login.",
  ],
  [
    "E se duas pessoas tiverem o mesmo nome?",
    "Use sobrenomes ou apelidos para diferenciar os participantes antes de sortear.",
  ],
  [
    "Quem pode ver o resultado?",
    "Qualquer pessoa com o link individual pode revelar aquele nome. Envie cada convite em particular e guarde o link do organizador, que dá acesso a todos os convites.",
  ],
  [
    "Como sei quem já revelou o nome?",
    "O painel do organizador mostra quem já revelou e quem ainda está pendente. Copie o link do organizador ou escaneie o QR Code para acompanhar em outro dispositivo.",
  ],
  [
    "Posso consultar meu amigo oculto de novo?",
    "Sim. Abra o mesmo convite para rever o nome, a data do encontro e o valor sugerido. Se perder o link, peça a quem organizou para reenviá-lo.",
  ],
];

function Artwork() {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg viewBox="0 0 520 410" fill="none">
        <path
          fill="#efe6ff"
          d="M53 215C50 91 153 3 284 29c76 15 205 43 193 177S360 403 237 385C124 369 56 327 53 215Z"
        />
        <path
          stroke="#af90ea"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 10"
          d="M80 312C-3 280 37 152 105 191s-36 81-10-32S284-4 404 84"
        />
      </svg>
      <Gift />
      <svg
        viewBox="0 0 520 410"
        fill="none"
        stroke="#32204e"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g transform="translate(36 268) rotate(-16 58 43)">
          <rect width="116" height="84" rx="12" fill="#ffb79d" />
          <path d="M4 78l53-45 55 45" fill="#ff9877" />
          <path d="M3 6l47 39q8 7 16 0l47-39" fill="#ffdbc6" />
          <path fill="#fff9e6" d="M58 38c-15-17-30 5 0 21 30-16 15-38 0-21Z" />
        </g>
        <g transform="translate(387 39) rotate(15 40 48)">
          <rect x="9" y="7" width="78" height="94" rx="11" fill="#ffc941" />
          <rect width="78" height="94" rx="11" fill="#fffdf7" />
          <path
            stroke="#7644de"
            strokeWidth="9"
            d="M25 34c0-20 31-20 29 0-1 12-15 10-15 21m0 15v1"
          />
        </g>
        <path
          fill="#ffcb42"
          d="M430 284q3 23 22 25-19 4-22 26-3-22-22-26 19-2 22-25Z"
        />
      </svg>
    </div>
  );
}

const demoNames = [
  "Mariana",
  "João",
  "Camila",
  "Bruno",
  "Luísa",
  "Pedro",
  "Gabriela",
  "André",
  "Beatriz",
  "Rafael",
  "Sofia",
  "Mateus",
];

function DemoReveal() {
  const [name, setName] = useState("");
  function pickName() {
    const options = demoNames.filter((candidate) => candidate !== name);
    setName(options[Math.floor(Math.random() * options.length)]);
  }
  return <Reveal name={name} onReveal={pickName} />;
}

export default function Landing() {
  const view = useSyncExternalStore(subscribe, currentView, () => "new");
  if (view === "invitation") return <DrawApp />;
  const action =
    view === "panel"
      ? "Abrir meu painel"
      : view === "draft"
        ? "Continuar sorteio"
        : "Criar meu sorteio";
  return (
    <div className={styles.page} id="inicio">
      <header className={styles.header}>
        <a href="#inicio">
          <Logo />
          Amigo Oculto
        </a>
        <nav>
          <a href="#como-funciona">Como funciona</a>
          <a href="#simular">Simular revelação</a>
          <a href="#duvidas">Dúvidas</a>
          <Link className={styles.navAction} href="/sorteio">
            {view === "new" ? "Criar sorteio" : action}
          </Link>
        </nav>
      </header>
      <main className={styles.content}>
        <section className={styles.intro}>
          <div className={styles.copy}>
            <h1>
              Amigo oculto
              <br />
              <span>sem papelzinho</span>
            </h1>
            <p>
              Cada pessoa presenteia alguém e recebe um presente de outra. Faça
              o sorteio online e deixe a surpresa para o dia da troca.
            </p>
            <Link className={styles.cta} href="/sorteio">
              {action} <span aria-hidden="true">→</span>
            </Link>
            <small>Grátis e sem cadastro</small>
          </div>
          <Artwork />
        </section>
        <section className={styles.guide} id="como-funciona">
          <h2>Como funciona?</h2>
          <div className={styles.steps}>
            {steps.map(({ title, text, icon }, i) => (
              <div className={styles.step} key={title}>
                <div className={styles.symbol}>
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {icon}
                  </svg>
                </div>
                <h3>
                  {i + 1}. {title}
                </h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section
          id="simular"
          className={styles.demo}
          aria-labelledby="demo-title"
        >
          <div className={styles.demoCopy}>
            <span>Demonstração</span>
            <h2 id="demo-title">Quem você tirou?</h2>
            <p>
              Abra o presente para ver como é receber um convite. O nome é
              fictício e a simulação não interfere no seu sorteio.
            </p>
          </div>
          <div className={`${styles.preview} reveal-stage`}>
            <Gift />
            <DemoReveal />
          </div>
        </section>
        <section className={styles.faq} id="duvidas">
          <h2>Dúvidas frequentes</h2>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <Link className={styles.cta} href="/sorteio">
            {action} <span aria-hidden="true">→</span>
          </Link>
        </section>
      </main>
      <footer className={styles.footer}>
        <Logo />
        Amigo Oculto<a href="#inicio">Voltar ao topo ↑</a>
      </footer>
    </div>
  );
}
