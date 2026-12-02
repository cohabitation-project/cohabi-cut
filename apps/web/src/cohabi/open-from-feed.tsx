"use client";

// Edit in Cohabi Cut, from the feed (Geoffrey, 2026-12-02): the feed's post screen saves the member's video and opens
// /cut/projects?video=<id>. The projects page makes a new phone-shaped project and hands the id on to the editor,
// which brings that video in and lays it on the timeline (filling the 9:16 frame). "Post to Cohabi" then returns to
// the feed's post screen with the edited video attached (composeUrl).

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useEditor } from "@/editor/use-editor";
import { processMediaAssets } from "@/media/processing";
import { buildElementFromMedia } from "@/timeline/element-utils";
import { DEFAULT_NEW_ELEMENT_DURATION } from "@/timeline/creation";
import { mediaTimeFromSeconds, ZERO_MEDIA_TIME } from "@/wasm";
import { fetchAsFile } from "./api";

const VIDEO_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** The ?video=<id> the feed sent, if it is a well-formed id. */
export function feedVideoId(search: string): string | null {
	const id = new URLSearchParams(search).get("video");
	return id && VIDEO_ID.test(id) ? id : null;
}

export function OpenFromFeed() {
	const editor = useEditor();
	const project = useEditor((e) => e.project.getActiveOrNull());
	const started = useRef(false);

	useEffect(() => {
		if (started.current || !project) return;
		const id = feedVideoId(window.location.search);
		if (!id) return;
		started.current = true;
		// Drop the id from the address straight away, so a reload doesn't bring the same video in twice.
		window.history.replaceState(null, "", window.location.pathname);
		const note = toast.loading("Bringing in your video from the feed…");
		(async () => {
			try {
				const file = await fetchAsFile({ id, kind: "video", name: "Your video", url: `/videos/${encodeURIComponent(id)}`, thumb: null, seconds: null });
				const [asset] = await processMediaAssets({ files: [file] });
				if (!asset) throw new Error("That video couldn't be read.");
				const added = await editor.media.addMediaAsset({ projectId: project.metadata.id, asset });
				if (!added) throw new Error("That video couldn't be added.");
				editor.timeline.insertElement({
					element: buildElementFromMedia({
						mediaId: added.id,
						mediaType: added.type,
						name: added.name,
						duration: added.duration != null ? mediaTimeFromSeconds({ seconds: added.duration }) : DEFAULT_NEW_ELEMENT_DURATION,
						startTime: ZERO_MEDIA_TIME,
					}),
					placement: { mode: "auto" },
				});
				toast.success("Your video is on the timeline. Post to Cohabi when it's ready.", { id: note });
			} catch (e) {
				toast.error(e instanceof Error ? e.message : "Couldn't bring your video in.", { id: note });
			}
		})();
	}, [editor, project]);

	return null;
}
