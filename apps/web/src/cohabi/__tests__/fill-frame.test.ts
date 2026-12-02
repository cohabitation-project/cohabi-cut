import { describe, expect, test } from "bun:test";
import { fillScale, fillUpdates, PHONE_FRAME } from "../fill-frame";

describe("fill the phone frame", () => {
	test("a 16:9 clip in a 9:16 frame is scaled up until it covers the frame", () => {
		const k = fillScale({ source: { width: 1920, height: 1080 }, frame: PHONE_FRAME });
		// contained: 1080 wide x 607.5 tall; covering needs 1920 tall -> x3.16
		expect(k).toBeCloseTo((1920 / 1080) / (1080 / 1920), 5);
		expect(1080 * (1080 / 1920) * k).toBeCloseTo(1920, 3); // height after contain x k fills the frame
	});
	test("a phone clip in a phone frame is left alone", () => {
		expect(fillScale({ source: { width: 720, height: 1280 }, frame: PHONE_FRAME })).toBeCloseTo(1, 9);
		const ups = fillUpdates({
			tracks: [{ id: "t", elements: [{ id: "e", type: "video", mediaId: "m", params: {} }] }],
			assets: new Map([["m", { width: 720, height: 1280 }]]),
			frame: PHONE_FRAME,
		});
		expect(ups).toEqual([]);
	});
	test("only untouched videos and images change; text and resized clips keep theirs", () => {
		const ups = fillUpdates({
			tracks: [{ id: "t", elements: [
				{ id: "v", type: "video", mediaId: "wide", params: {} },
				{ id: "i", type: "image", mediaId: "wide", params: { "transform.scaleX": 1, "transform.scaleY": 1 } },
				{ id: "sized", type: "video", mediaId: "wide", params: { "transform.scaleX": 0.5, "transform.scaleY": 0.5 } },
				{ id: "txt", type: "text", params: {} },
			] }],
			assets: new Map([["wide", { width: 1920, height: 1080 }]]),
			frame: PHONE_FRAME,
		});
		expect(ups.map((u) => u.elementId)).toEqual(["v", "i"]);
		expect(ups[0].patch.params["transform.scaleX"]).toBeGreaterThan(3);
	});
	test("missing sizes never divide by zero", () => {
		expect(fillScale({ source: { width: 0, height: 0 }, frame: PHONE_FRAME })).toBe(1);
	});
});
