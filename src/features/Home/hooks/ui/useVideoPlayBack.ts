import { useCallback, useRef } from "react";
import type { VideoWithFrameCallback } from "../../types";

/**
 *  The only job of this hook is to play the video from 
 * scene A to B and tell us when it reaches scene B
 */
export const useVideoPlayback = () => {
    const animationIdRef = useRef<number | null>(null);

    const stop = useCallback(() => {
        if (animationIdRef.current !== null) {
            cancelAnimationFrame(
                animationIdRef.current
            );

            animationIdRef.current = null;
        }
    }, []);

    const playUntil = useCallback(
        (
            video: HTMLVideoElement,
            startTime: number,
            endTime: number,
            onComplete: () => void
        ) => {
            video.pause();

            video.currentTime = startTime;

            const frameVideo =
                video as VideoWithFrameCallback;

            let frameCallbackId: number | null = null;
            let completed = false;

            const cleanup = () => {
                if (
                    frameCallbackId !== null &&
                    frameVideo.cancelVideoFrameCallback
                ) {
                    frameVideo.cancelVideoFrameCallback(
                        frameCallbackId
                    );

                    frameCallbackId = null;
                }
            };

            const finish = () => {
                if (completed) {
                    return;
                }

                completed = true;

                cleanup();

                video.pause();

                /*
                 * Snap to the exact logical boundary.
                 */
                video.currentTime = endTime;

                onComplete();
            };

            /*
             * Modern browser path.
             */
            if (
                frameVideo.requestVideoFrameCallback
            ) {
                const checkFrame = (
                    _now: number,
                    metadata: {
                        mediaTime: number;
                        presentedFrames: number;
                    }
                ) => {
                    if (completed) {
                        return;
                    }

                    if (
                        metadata.mediaTime >=
                        endTime
                    ) {
                        finish();
                        return;
                    }

                    frameCallbackId =
                        frameVideo.requestVideoFrameCallback(
                            checkFrame
                        );
                };

                frameCallbackId =
                    frameVideo.requestVideoFrameCallback(
                        checkFrame
                    );

                video.play().catch((error) => {
                    console.error(
                        "Video playback failed:",
                        error
                    );

                    cleanup();
                });

                return;
            }

            /*
             * Fallback for browsers without
             * requestVideoFrameCallback.
             */
            const handleTimeUpdate = () => {
                if (
                    video.currentTime >=
                    endTime
                ) {
                    video.removeEventListener(
                        "timeupdate",
                        handleTimeUpdate
                    );

                    finish();
                }
            };

            video.addEventListener(
                "timeupdate",
                handleTimeUpdate
            );

            video.play().catch((error) => {
                console.error(
                    "Video playback failed:",
                    error
                );

                video.removeEventListener(
                    "timeupdate",
                    handleTimeUpdate
                );
            });
        },
        []
    );

    return {
        playUntil,
        stop,
    };
};