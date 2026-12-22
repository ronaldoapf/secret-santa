import "./globals.css";

export const metadata = {
  title: "Amigo Oculto – Sorteio online sem cadastro",
  description:
    "Organize um amigo oculto com a família, amigos ou colegas. Combine a data e o valor do presente, faça o sorteio e envie os convites por WhatsApp ou QR Code.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
