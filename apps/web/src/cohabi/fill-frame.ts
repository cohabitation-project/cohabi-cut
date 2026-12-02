// Cohabi: make a project phone-shaped AND fill the frame (Geoffrey, 2026-12-02: a wide clip in a 9:16 frame came out
// "a giant screen with this tiny video, two black giant bars"). The renderer fits each picture inside the frame
// (contain) and then applies the element's own scale, so filling the frame means scaling each picture by
// cover / contain. Pictures the member already resized keep their size.
import type { TCanvasSize } from "@/project/types";

export const PHONE_FRAME: TCanvasSize = { width: 1080, height: 1920 };

/** The scale that turns a contained picture into one that covers the frame (1 when the shapes already match). */
export function fillScale({
	source,
	frame,
}: {
	source: { width: number; height: number };
	frame: TCanvasSize;
}): number {
	if (!(source.width > 0 && source.height > 0 && frame.width > 0 && frame.height > 0)) return 1;
	const sx = frame.width / source.width;
	const sy = frame.height / source.height;
	return Math.max(sx, sy) / Math.min(sx, sy);
}

type ElementLike = {
	id: string;
	type: string;
	mediaId?: string;
	params: Record<string, unknown>;
};
type TrackLike = { id: string; elements: ElementLike[] };

/** The element updates that make every untouched video or image fill `frame`. Pure, so it can be tested. */
export function fillUpdates({
	tracks,
	assets,
	frame,
}: {
	tracks: TrackLike[];
	assets: Map<string, { width?: number; height?: number }>;
	frame: TCanvasSize;
}): Array<{ trackId: string; elementId: string; patch: { params: Record<string, number> } }> {
	const out: Array<{ trackId: string; elementId: string; patch: { params: Record<string, number> } }> = [];
	for (const track of tracks) {
		for (const el of track.elements) {
			if ((el.type !== "video" && el.type !== "image") || !el.mediaId) continue;
			const a = assets.get(el.mediaId);
			if (!a?.width || !a?.height) continue;
			const sx = Number(el.params["transform.scaleX"] ?? 1);
			const sy = Number(el.params["transform.scaleY"] ?? 1);
			if (sx !== 1 || sy !== 1) continue; // the member sized this one: leave it
			const k = fillScale({ source: { width: a.width, height: a.height }, frame });
			if (Math.abs(k - 1) < 1e-6) continue;
			out.push({ trackId: track.id, elementId: el.id, patch: { params: { "transform.scaleX": k, "transform.scaleY": k } } });
		}
	}
	return out;
}
