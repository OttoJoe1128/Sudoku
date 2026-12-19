import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { publishCarousel, publishReel, publishSingleImage } from './instagramApi.js';

export interface QueuePost {
  id: string;
  type: 'image' | 'carousel' | 'reel';
  title: string;
  status: 'draft' | 'approved' | 'published';
  mediaFiles: string[];
  caption: string;
  publishedMediaId?: string;
  publishedAt?: string;
  thumbOffsetMs?: number;
  coverFile?: string;
}

type QueueItem = QueuePost;

function getRepoInfo(): { ownerAndRepo: string; commitRef: string } {
  let ownerAndRepo = 'ottojoe/Sudoku-main';
  let commitRef = process.env.GITHUB_SHA || '';

  if (process.env.GITHUB_REPOSITORY) {
    ownerAndRepo = process.env.GITHUB_REPOSITORY;
  } else {
    try {
      const remoteUrl = execSync('git remote get-url origin', { encoding: 'utf-8' }).trim();
      const match = remoteUrl.match(/github\.com[:/]([^/]+\/[^/.]+)(\.git)?$/);
      if (match && match[1]) {
        ownerAndRepo = match[1];
      }
    } catch {
      // Fallback if git command fails
    }
  }

  if (!commitRef) {
    try {
      commitRef = execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim();
    } catch {
      commitRef = process.env.GITHUB_REF_NAME || 'main';
    }
  }

  return { ownerAndRepo, commitRef };
}

function parseArgs(): { postId?: string } {
  const args = process.argv.slice(2);
  let postId: string | undefined;

  for (const arg of args) {
    if (arg.startsWith('--id=')) {
      postId = arg.split('=')[1];
    } else if (arg.startsWith('-id=')) {
      postId = arg.split('=')[1];
    } else if (!arg.startsWith('-')) {
      postId = arg;
    }
  }

  return { postId };
}

async function main() {
  const queuePath = path.resolve('campaign/queue.json');
  if (!fs.existsSync(queuePath)) {
    console.error(`[Publish Queue Error] Queue file not found at: ${queuePath}`);
    process.exit(1);
  }

  const queueRaw = fs.readFileSync(queuePath, 'utf-8');
  const queue: QueueItem[] = JSON.parse(queueRaw);

  const { postId } = parseArgs();
  let targetPost: QueueItem | undefined;

  if (postId) {
    targetPost = queue.find((item) => item.id === postId);
    if (!targetPost) {
      console.error(`[Publish Queue Error] Specified post ID "${postId}" was not found in campaign/queue.json`);
      process.exit(1);
    }
  } else {
    targetPost = queue.find((item) => item.status === 'approved');
    if (!targetPost) {
      console.log('[Publish Queue] No approved post found in queue to publish.');
      process.exit(0);
    }
  }

  const { ownerAndRepo, commitRef } = getRepoInfo();
  const rawBaseUrl = `https://raw.githubusercontent.com/${ownerAndRepo}/${commitRef}`;

  const publicUrls = targetPost.mediaFiles.map((filePath) => {
    const cleanPath = filePath.replace(/^\.\//, '');
    return `${rawBaseUrl}/${cleanPath}`;
  });

  let reelOptions: { thumbOffsetMs?: number; coverUrl?: string } | undefined;
  if (targetPost.type === 'reel') {
    if (targetPost.coverFile) {
      const cleanCoverPath = targetPost.coverFile.replace(/^\.\//, '');
      reelOptions = { coverUrl: `${rawBaseUrl}/${cleanCoverPath}` };
    } else if (typeof targetPost.thumbOffsetMs === 'number') {
      reelOptions = { thumbOffsetMs: targetPost.thumbOffsetMs };
    }
  }

  const isDryRun = process.env.DRY_RUN !== 'false';

  console.log('==================================================');
  console.log(`[PUBLISH QUEUE] MODE: ${isDryRun ? 'DRY RUN (Simulated)' : 'LIVE (Meta Graph API)'}`);
  console.log(`Target Post ID : ${targetPost.id}`);
  console.log(`Title          : ${targetPost.title}`);
  console.log(`Type           : ${targetPost.type}`);
  console.log(`Current Status : ${targetPost.status}`);
  if (reelOptions?.coverUrl) {
    console.log(`Cover Setting  : cover_url = ${reelOptions.coverUrl}`);
  } else if (typeof reelOptions?.thumbOffsetMs === 'number') {
    console.log(`Cover Setting  : thumb_offset = ${reelOptions.thumbOffsetMs} ms`);
  }
  console.log('Media URLs     :');
  publicUrls.forEach((url) => console.log(`  - ${url}`));
  console.log('Caption        :');
  console.log('--------------------------------------------------');
  console.log(targetPost.caption);
  console.log('==================================================');

  if (isDryRun) {
    console.log('[Publish Queue] DRY_RUN is active. No actual publication was performed.');
    process.exit(0);
  }

  // LIVE PUBLISHING MODE
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_USER_ID;

  if (!accessToken || !igUserId) {
    console.error('[Publish Queue Error] INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_USER_ID environment variable is missing.');
    process.exit(1);
  }

  let publishedMediaId = '';

  if (targetPost.type === 'image') {
    publishedMediaId = await publishSingleImage({
      igUserId,
      accessToken,
      imageUrl: publicUrls[0],
      caption: targetPost.caption,
    });
  } else if (targetPost.type === 'carousel') {
    publishedMediaId = await publishCarousel({
      igUserId,
      accessToken,
      imageUrls: publicUrls,
      caption: targetPost.caption,
    });
  } else if (targetPost.type === 'reel') {
    publishedMediaId = await publishReel({
      igUserId,
      accessToken,
      videoUrl: publicUrls[0],
      caption: targetPost.caption,
      options: reelOptions,
    });
  } else {
    console.error(`[Publish Queue Error] Unsupported post type: ${(targetPost as QueueItem).type}`);
    process.exit(1);
  }

  // Update post status in queue.json
  targetPost.status = 'published';
  targetPost.publishedMediaId = publishedMediaId;
  targetPost.publishedAt = new Date().toISOString();

  fs.writeFileSync(queuePath, JSON.stringify(queue, null, 2), 'utf-8');
  console.log(`[Publish Queue] Successfully published post "${targetPost.id}"! Media ID: ${publishedMediaId}`);
}

main().catch((err) => {
  console.error('[Publish Queue Error]:', err);
  process.exit(1);
});
