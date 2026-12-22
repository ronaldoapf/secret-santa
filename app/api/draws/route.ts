import {
  draw,
  normalizeDrawName,
  participants,
  validEventDate,
  normalizeGiftValue,
} from "@/app/game";
import { database } from "@/lib/prisma";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const body = await request.json().catch(() => null);
  const names = participants(body?.names);
  const drawName = normalizeDrawName(body?.drawName);
  const eventDate = body?.eventDate;
  const giftValue = normalizeGiftValue(body?.giftValue);
  if (!drawName || !names || !validEventDate(eventDate) || !giftValue)
    return new Response(null, { status: 400 });
  const invitations = draw(names).map((pair) => ({
    ...pair,
    token: crypto.randomUUID(),
  }));
  try {
    const { organizerToken } = await database().draw.create({
      select: { organizerToken: true },
      data: {
        name: drawName,
        eventDate: new Date(eventDate + "T00:00:00Z"),
        giftValue,
        invitations: { createMany: { data: invitations } },
      },
    });
    return Response.json(
      {
        organizerToken,
        drawName,
        eventDate,
        giftValue,
        names,
        links: invitations.map((item) => item.token),
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
