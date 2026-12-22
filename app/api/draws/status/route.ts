import { isToken } from "@/app/game";
import { database } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const organizerToken = body?.organizerToken;
  if (!isToken(organizerToken)) return new Response(null, { status: 400 });
  try {
    const draw = await database().draw.findUnique({
      where: { organizerToken },
      select: {
        invitations: {
          where: { revealedAt: { not: null } },
          select: { name: true },
        },
      },
    });
    if (!draw) return new Response(null, { status: 404 });
    return Response.json(
      draw.invitations.map((i) => i.name),
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
