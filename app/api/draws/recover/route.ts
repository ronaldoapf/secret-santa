import { isToken } from "@/app/game";
import { legacyProof } from "@/app/legacy-proof";
import { database } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isToken(body?.token) || typeof body.proof !== "string")
    return new Response(null, { status: 400 });
  try {
    const invitation = await database().invitation.findUnique({
      where: { token: body.token },
      select: {
        draw: {
          select: {
            organizerToken: true,
            invitations: { select: { token: true } },
          },
        },
      },
    });
    if (!invitation) return new Response(null, { status: 404 });
    const { invitations, organizerToken } = invitation.draw;
    if (body.proof !== (await legacyProof(invitations.map((i) => i.token))))
      return new Response(null, { status: 404 });
    return Response.json(
      { organizerToken },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
