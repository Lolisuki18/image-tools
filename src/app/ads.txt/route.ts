// Served at /ads.txt. Google checks this file as part of AdSense review —
// the pub-id line must match the account requesting to serve ads on this
// domain. Derived from NEXT_PUBLIC_ADSENSE_CLIENT_ID so there's one place
// to set the id (see .env.example) instead of duplicating it here.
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
