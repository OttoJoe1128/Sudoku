const GRAPH_API_VERSION = 'v24.0';
const BASE_URL = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

interface ContainerStatusResponse {
  status_code?: string;
  status?: string;
  id?: string;
  error?: unknown;
}

/**
 * Polls Meta Graph API for container processing status until it turns FINISHED or throws on ERROR.
 */
async function waitForContainerFinished(containerId: string, accessToken: string, maxAttempts = 30, intervalMs = 3000): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const url = `${BASE_URL}/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(url);
    const data = (await res.json()) as ContainerStatusResponse;

    if (!res.ok || data.error) {
      throw new Error(`[Meta Graph API] Status check failed for container ${containerId}: ${JSON.stringify(data)}`);
    }

    const statusCode = data.status_code?.toUpperCase();
    console.log(`[Meta Graph API] Container ${containerId} status (attempt ${attempt}/${maxAttempts}): ${statusCode || data.status}`);

    if (statusCode === 'FINISHED') {
      return;
    }

    if (statusCode === 'ERROR') {
      throw new Error(`[Meta Graph API] Container ${containerId} processing failed with ERROR status. Details: ${JSON.stringify(data)}`);
    }

    // Wait before next check
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error(`[Meta Graph API] Container ${containerId} processing timed out after ${maxAttempts * (intervalMs / 1000)} seconds.`);
}

/**
 * Publishes container to Instagram Media feed
 */
async function publishContainer(igUserId: string, containerId: string, accessToken: string): Promise<string> {
  const url = `${BASE_URL}/${igUserId}/media_publish`;
  const body = new URLSearchParams({
    creation_id: containerId,
    access_token: accessToken,
  });

  const res = await fetch(url, { method: 'POST', body });
  const data = (await res.json()) as { id?: string; error?: unknown };

  if (!res.ok || !data.id) {
    throw new Error(`[Meta Graph API] Failed to publish container ${containerId}: ${JSON.stringify(data)}`);
  }

  return data.id;
}

export interface PublishImageParams {
  igUserId: string;
  accessToken: string;
  imageUrl: string;
  caption: string;
}

/**
 * Publishes a single image post to Instagram.
 */
export async function publishSingleImage({ igUserId, accessToken, imageUrl, caption }: PublishImageParams): Promise<string> {
  console.log(`[Meta Graph API] Creating single image container for URL: ${imageUrl}`);
  const createUrl = `${BASE_URL}/${igUserId}/media`;
  const body = new URLSearchParams({
    image_url: imageUrl,
    caption,
    access_token: accessToken,
  });

  const res = await fetch(createUrl, { method: 'POST', body });
  const data = (await res.json()) as { id?: string; error?: unknown };

  if (!res.ok || !data.id) {
    throw new Error(`[Meta Graph API] Single image container creation failed: ${JSON.stringify(data)}`);
  }

  const containerId = data.id;
  await waitForContainerFinished(containerId, accessToken);
  const mediaId = await publishContainer(igUserId, containerId, accessToken);
  console.log(`[Meta Graph API] Successfully published single image. Media ID: ${mediaId}`);
  return mediaId;
}

export interface PublishCarouselParams {
  igUserId: string;
  accessToken: string;
  imageUrls: string[];
  caption: string;
}

/**
 * Publishes a carousel post to Instagram.
 */
export async function publishCarousel({ igUserId, accessToken, imageUrls, caption }: PublishCarouselParams): Promise<string> {
  if (imageUrls.length < 2 || imageUrls.length > 10) {
    throw new Error('[Meta Graph API] Carousel posts require between 2 and 10 image URLs.');
  }

  console.log(`[Meta Graph API] Creating ${imageUrls.length} carousel item containers...`);
  const itemContainerIds: string[] = [];

  for (const url of imageUrls) {
    const createUrl = `${BASE_URL}/${igUserId}/media`;
    const body = new URLSearchParams({
      image_url: url,
      is_carousel_item: 'true',
      access_token: accessToken,
    });

    const res = await fetch(createUrl, { method: 'POST', body });
    const data = (await res.json()) as { id?: string; error?: unknown };

    if (!res.ok || !data.id) {
      throw new Error(`[Meta Graph API] Carousel item creation failed for ${url}: ${JSON.stringify(data)}`);
    }

    itemContainerIds.push(data.id);
  }

  // Wait for all item containers to be finished
  for (const itemId of itemContainerIds) {
    await waitForContainerFinished(itemId, accessToken);
  }

  console.log(`[Meta Graph API] Creating parent carousel container...`);
  const carouselUrl = `${BASE_URL}/${igUserId}/media`;
  const parentBody = new URLSearchParams({
    media_type: 'CAROUSEL',
    children: itemContainerIds.join(','),
    caption,
    access_token: accessToken,
  });

  const parentRes = await fetch(carouselUrl, { method: 'POST', body: parentBody });
  const parentData = (await parentRes.json()) as { id?: string; error?: unknown };

  if (!parentRes.ok || !parentData.id) {
    throw new Error(`[Meta Graph API] Carousel parent container creation failed: ${JSON.stringify(parentData)}`);
  }

  const parentContainerId = parentData.id;
  await waitForContainerFinished(parentContainerId, accessToken);

  const mediaId = await publishContainer(igUserId, parentContainerId, accessToken);
  console.log(`[Meta Graph API] Successfully published carousel. Media ID: ${mediaId}`);
  return mediaId;
}

export interface PublishReelParams {
  igUserId: string;
  accessToken: string;
  videoUrl: string;
  caption: string;
  options?: {
    thumbOffsetMs?: number;
    coverUrl?: string;
  };
}

/**
 * Publishes a Reel to Instagram.
 */
export async function publishReel({ igUserId, accessToken, videoUrl, caption, options }: PublishReelParams): Promise<string> {
  console.log(`[Meta Graph API] Creating Reel container for video URL: ${videoUrl}`);
  const bodyParams: Record<string, string> = {
    media_type: 'REELS',
    video_url: videoUrl,
    caption,
    share_to_feed: 'true',
    access_token: accessToken,
  };

  if (options?.coverUrl) {
    bodyParams.cover_url = options.coverUrl;
    console.log(`[Meta Graph API] Using cover_url: ${options.coverUrl}`);
  } else if (typeof options?.thumbOffsetMs === 'number') {
    bodyParams.thumb_offset = String(options.thumbOffsetMs);
    console.log(`[Meta Graph API] Using thumb_offset: ${options.thumbOffsetMs} ms`);
  }

  const createUrl = `${BASE_URL}/${igUserId}/media`;
  const body = new URLSearchParams(bodyParams);

  const res = await fetch(createUrl, { method: 'POST', body });
  const data = (await res.json()) as { id?: string; error?: unknown };

  if (!res.ok || !data.id) {
    throw new Error(`[Meta Graph API] Reel container creation failed: ${JSON.stringify(data)}`);
  }

  const containerId = data.id;
  await waitForContainerFinished(containerId, accessToken, 60, 5000); // Video processing might take longer
  const mediaId = await publishContainer(igUserId, containerId, accessToken);
  console.log(`[Meta Graph API] Successfully published Reel. Media ID: ${mediaId}`);
  return mediaId;
}
