const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export function GET() {
  const pubId = clientId?.replace(/^ca-/, "");
  const body = pubId
    ? `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`
    : "# NEXT_PUBLIC_ADSENSE_CLIENT_ID not set yet\n";

  return new Response(body, {
    headers: { "Content-Type": "text/plain" },
  });
}
