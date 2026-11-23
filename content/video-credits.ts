// Photo credits for the home-page hero video (23 Nov 2026). The CC BY 3.0 licence REQUIRES a visible credit with the
// author, a licence link, the source and a note that the photos were changed – shown at the bottom of the home page.
// If the video is replaced (npm run video), update or empty this list.

export type VideoCredit = { title: string; author: string; licence: "CC0" | "CC BY 3.0"; source: string };

// Current clip (23 Nov 2026) = Aldy's own white Land Cruiser photos → no credit needed. Add entries here only if the
// video uses third-party CC BY photos again (the home page shows the credit line whenever this list is not empty).
export const videoCredits: VideoCredit[] = [];

export const licenceUrl = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
} as const;
