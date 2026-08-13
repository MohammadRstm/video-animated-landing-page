import { useCallback, useRef } from "react";
import type { VideoWithFrameCallback } from "../../types";

/**
 * Low-level video playback primitive.
 *
 * Responsible for:
 * - Seeking a video element to a start time
 * - Waiting for the seek to complete before playing
 * - Stopping playback when a rendered frame reaches the end time
 * - Cleaning up all listeners and callbacks on each new call
 *
 * Not responsible for scene logic, active-video state, or UI concerns.
 */
export const useVideoPlayback = () => {
    // Tracks the active requestVideoFrameCallback handle so it can be cancelled.
    const frameCallbackIdRef = useRef<number | null>(null);
    const activeVideoElementRef = useRef<HTMLVideoElement | null>(null);

    // Tracks the pending "seeked" listener so it can be removed if a new
    // transition starts before the current seek resolves.
    const pendingSeekListenerRef = useRef<{
        video: HTMLVideoElement;
        listener: EventListener;
    } | null>(null);

    /**
     * Cancels any in-flight seek listener and rVFC loop from the previous
     * playUntil call. Called at the start of every new playUntil invocation.
     */
    const cancelPending = useCallback(() => {
        if (pendingSeekListenerRef.current) {
            const { video, listener } = pendingSeekListenerRef.current;
            video.removeEventListener("seeked", listener);
            pendingSeekListenerRef.current = null;
        }

        if (frameCallbackIdRef.current !== null && activeVideoElementRef.current) {
            const fv = activeVideoElementRef.current as VideoWithFrameCallback;
            fv.cancelVideoFrameCallback?.(frameCallbackIdRef.current);
            frameCallbackIdRef.current = null;
            activeVideoElementRef.current = null;
        }
    }, []);

    /**
     * Seeks `video` to `startTime`, then plays it until a rendered frame
     * reaches `endTime`, at which point playback is stopped and `onComplete`
     * is called.
     *
     * `onSeekComplete` fires after the seek succeeds but before playback
     * starts — use this to make the video visible so no stale frame is shown.
     */
    const playUntil = useCallback(
        (
            video: HTMLVideoElement,
            startTime: number,
            endTime: number,
            onComplete: () => void,
            onSeekComplete?: () => void
        ) => {
            cancelPending();

            let completed = false;

            /**
             * Stops playback, snaps currentTime to the boundary, and calls
             * onComplete. The `completed` flag makes this idempotent so both
             * the rVFC path and the "ended" fallback can safely call it.
             */
            const finish = () => {
                if (completed) return;
                completed = true;

                // Cancel the rVFC loop before pausing.
                if (frameCallbackIdRef.current !== null && activeVideoElementRef.current) {
                    const fv = activeVideoElementRef.current as VideoWithFrameCallback;
                    fv.cancelVideoFrameCallback?.(frameCallbackIdRef.current);
                    frameCallbackIdRef.current = null;
                    activeVideoElementRef.current = null;
                }

                video.pause();
                // Snap to the exact logical boundary.
                // When endTime === video.duration the browser clamps currentTime
                // to the last decodable frame, which is close enough.
                video.currentTime = endTime;

                onComplete();
            };

            /**
             * Runs once the seek to `startTime` has completed.
             * Registers the frame-boundary check and starts playback.
             */
            const startPlayback = () => {
                video.removeEventListener("seeked", startPlayback);

                if (pendingSeekListenerRef.current?.listener === startPlayback) {
                    pendingSeekListenerRef.current = null;
                }

                // Signal the caller that the seek is done so they can safely
                // make this video visible without exposing a stale frame.
                onSeekComplete?.();

                activeVideoElementRef.current = video;

                const frameVideo = video as VideoWithFrameCallback;

                if (frameVideo.requestVideoFrameCallback) {
                    // Modern path: detect the boundary using the actual rendered
                    // media time, not video.currentTime, to avoid drift.
                    const checkFrame = (
                        _now: number,
                        metadata: { mediaTime: number }
                    ) => {
                        if (completed) return;

                        if (metadata.mediaTime >= endTime) {
                            finish();
                            return;
                        }

                        frameCallbackIdRef.current =
                            frameVideo.requestVideoFrameCallback(checkFrame);
                    };

                    frameCallbackIdRef.current =
                        frameVideo.requestVideoFrameCallback(checkFrame);
                } else {
                    // Fallback for browsers without rVFC.
                    const onTimeUpdate = () => {
                        if (video.currentTime >= endTime) {
                            video.removeEventListener("timeupdate", onTimeUpdate);
                            finish();
                        }
                    };
                    video.addEventListener("timeupdate", onTimeUpdate);
                }

                // When endTime === video.duration the browser fires "ended"
                // instead of delivering a final rVFC frame at exactly that time.
                // Without this, finish() would never be called and isTransitioning
                // would remain true forever.
                video.addEventListener("ended", finish, { once: true });

                video.play().catch(() => {
                    // A play() abort typically means a new transition started
                    // and cancelled this one — safe to ignore.
                });
            };

            // Pause first so setting currentTime is a clean seek.
            video.pause();

            pendingSeekListenerRef.current = { video, listener: startPlayback };
            video.addEventListener("seeked", startPlayback, { once: true });

            video.currentTime = startTime;

            // The browser sometimes skips the "seeked" event when the video is
            // already at startTime (e.g. first play from 0). Detect and handle.
            if (Math.abs(video.currentTime - startTime) < 0.001) {
                video.removeEventListener("seeked", startPlayback);
                pendingSeekListenerRef.current = null;
                startPlayback();
            }
        },
        [cancelPending]
    );

    return { playUntil };
};