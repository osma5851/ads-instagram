const GRAPH_API_BASE = "https://graph.facebook.com/v21.0";

interface TokenResponse {
  access_token: string;
  token_type: string;
}

interface IGAccountResponse {
  instagram_business_account?: { id: string };
}

/**
 * Build Instagram OAuth URL
 */
export function getAuthUrl(): string {
  const appId = process.env.INSTAGRAM_APP_ID;
  const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
  const scope = "instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement";
  return `https://www.facebook.com/v21.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri!)}&scope=${scope}&response_type=code`;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(code: string): Promise<string> {
  const res = await fetch(`${GRAPH_API_BASE}/oauth/access_token?` + new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!,
    client_secret: process.env.INSTAGRAM_APP_SECRET!,
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
    code,
  }));

  if (!res.ok) throw new Error(`Token exchange failed: ${await res.text()}`);
  const data: TokenResponse = await res.json();
  return data.access_token;
}

/**
 * Get Instagram Business Account ID from a Facebook Page
 */
export async function getInstagramAccountId(accessToken: string): Promise<string> {
  // Get pages first
  const pagesRes = await fetch(`${GRAPH_API_BASE}/me/accounts?access_token=${accessToken}`);
  if (!pagesRes.ok) throw new Error("Failed to get pages");
  const pages = await pagesRes.json();

  if (!pages.data?.length) throw new Error("No Facebook Pages found");

  // Get IG account from first page
  const pageId = pages.data[0].id;
  const igRes = await fetch(
    `${GRAPH_API_BASE}/${pageId}?fields=instagram_business_account&access_token=${accessToken}`
  );
  if (!igRes.ok) throw new Error("Failed to get IG account");
  const igData: IGAccountResponse = await igRes.json();

  if (!igData.instagram_business_account?.id) {
    throw new Error("No Instagram Business Account linked to this Page");
  }

  return igData.instagram_business_account.id;
}

/**
 * Publish a reel to Instagram (two-step process)
 */
export async function publishReel(
  accessToken: string,
  igUserId: string,
  videoUrl: string,
  caption?: string
): Promise<string> {
  // Step 1: Create media container
  const createParams = new URLSearchParams({
    media_type: "REELS",
    video_url: videoUrl,
    access_token: accessToken,
  });
  if (caption) createParams.set("caption", caption);

  const createRes = await fetch(`${GRAPH_API_BASE}/${igUserId}/media`, {
    method: "POST",
    body: createParams,
  });
  if (!createRes.ok) throw new Error(`Create container failed: ${await createRes.text()}`);
  const { id: containerId } = await createRes.json();

  // Step 2: Poll until FINISHED
  let status = "IN_PROGRESS";
  let attempts = 0;
  while (status !== "FINISHED" && attempts < 30) {
    await new Promise((r) => setTimeout(r, 3000));
    const statusRes = await fetch(
      `${GRAPH_API_BASE}/${containerId}?fields=status_code&access_token=${accessToken}`
    );
    const statusData = await statusRes.json();
    status = statusData.status_code;
    if (status === "ERROR") throw new Error("Media processing failed on Instagram");
    attempts++;
  }

  if (status !== "FINISHED") throw new Error("Media processing timed out");

  // Step 3: Publish
  const publishRes = await fetch(`${GRAPH_API_BASE}/${igUserId}/media_publish`, {
    method: "POST",
    body: new URLSearchParams({
      creation_id: containerId,
      access_token: accessToken,
    }),
  });
  if (!publishRes.ok) throw new Error(`Publish failed: ${await publishRes.text()}`);
  const { id: mediaId } = await publishRes.json();
  return mediaId;
}
