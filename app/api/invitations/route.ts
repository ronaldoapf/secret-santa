import { isToken } from "@/app/game";
import { database } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isToken(body?.token)) return new Response(null, { status: 400 });
  try {
    const invitation = await database().invitation.findUnique({
      where: { token: body.token },
      select: {
        name: true,
        recipient: true,
        draw: { select: { name: true, eventDate: true, giftValue: true } },
      },
    });
    if (!invitation) return new Response(null, { status: 404 });
    const { draw, ...pair } = invitation;
    return Response.json(
      {
        ...pair,
        drawName: draw.name,
        eventDate: draw.eventDate?.toISOString().slice(0, 10),
        giftValue: draw.giftValue?.toFixed(2),
      },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isToken(body?.token)) return new Response(null, { status: 400 });
  try {
    await database().invitation.updateMany({
      where: { token: body.token, revealedAt: null },
      data: { revealedAt: new Date() },
    });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
