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
        name: true,
        eventDate: true,
        giftValue: true,
        invitations: {
          select: { name: true, token: true },
          orderBy: { name: "asc" },
        },
      },
    });
    if (!draw) return new Response(null, { status: 404 });
    return Response.json(
      {
        drawName: draw.name,
        eventDate: draw.eventDate?.toISOString().slice(0, 10),
        giftValue: draw.giftValue?.toFixed(2),
        names: draw.invitations.map((i) => i.name),
        links: draw.invitations.map((i) => i.token),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
