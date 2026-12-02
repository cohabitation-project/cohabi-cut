import type { TCanvasSize } from "@/project/types";

// Cohabi: the feed is phone-shaped, so phone (9:16) comes first and is the default (Geoffrey, 2026-12-02:
// "Post to Cohabi came out in that wide format").
export const DEFAULT_CANVAS_PRESETS: TCanvasSize[] = [
	{ width: 1080, height: 1920 },
	{ width: 1920, height: 1080 },
	{ width: 1080, height: 1080 },
	{ width: 1440, height: 1080 },
];

export const DEFAULT_CANVAS_SIZE: TCanvasSize = { width: 1080, height: 1920 };
