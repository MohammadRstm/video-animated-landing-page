import {
    useCallback,
    useRef,
    useState,
} from "react";
import { useVideoPlayback } from "./useVideoPlayBack";
import { scenes } from "../../data/scenes";

type VideoRefs = {
    forwardVideoRef: React.RefObject<HTMLVideoElement | null>;
    reverseVideoRef: React.RefObject<HTMLVideoElement | null>;
};

/**
 * Manages scene state and drives video transitions.
 *
 * Responsible for:
 * - Tracking the current scene index (both as state for UI and as a ref
 *   for the wheel handler which must read without a render cycle)
 * - Calculating reverse-video timestamps from original-video timestamps
 * - Orchestrating forward and backward transitions via useVideoPlayback
 * - Controlling which video element is visible
 *
 * Not responsible for capturing user input or initialising video elements.
 */
export const useSceneNavigation = ({
    forwardVideoRef,
    reverseVideoRef,
}: VideoRefs) => {
    // Ref mirrors of state values that must be readable synchronously
    // inside event handlers without waiting for a React re-render.
    const currentSceneRef = useRef(0);
    const isTransitioningRef = useRef(false);

    const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [activeVideo, setActiveVideo] = useState<"forward" | "reverse">("forward");

    const { playUntil } = useVideoPlayback();

    /**
     * Updates both the ref and the React state so the wheel handler
     * (which reads the ref) and the UI (which reads the state) always agree.
     */
    const setTransitioning = useCallback((value: boolean) => {
        isTransitioningRef.current = value;
        setIsTransitioning(value);
    }, []);

    // ─────────────────────────────────────────────────────────────────────────
    // Timestamp helpers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Converts an original-video timestamp to its equivalent position in the
     * reverse video file.
     *
     * The reverse file is a physical reversal of the original, so:
     *   reverseTime = reverseDuration - originalTime
     */
    const toReverseTime = useCallback(
        (originalTime: number): number => {
            const video = reverseVideoRef.current;
            if (!video || !Number.isFinite(video.duration)) return 0;
            return Math.max(0, Math.min(video.duration, video.duration - originalTime));
        },
        [reverseVideoRef]
    );

    // ─────────────────────────────────────────────────────────────────────────
    // Transition completion
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Called by playUntil's onComplete once a transition finishes playing.
     * Snaps the video to the exact scene boundary and commits the new scene
     * index to both the ref and state.
     */
    const finishTransition = useCallback(
        (nextSceneIndex: number, video: HTMLVideoElement, finalTime: number) => {
            video.pause();

            // Allow new transitions as soon as the video is stopped.
            setTransitioning(false);

            const commit = () => {
                video.removeEventListener("seeked", commit);
                currentSceneRef.current = nextSceneIndex;
                setCurrentSceneIndex(nextSceneIndex);
            };

            video.addEventListener("seeked", commit, { once: true });
            video.currentTime = finalTime;

            // Fast path: already at the target (e.g. after "ended" fires).
            if (Math.abs(video.currentTime - finalTime) < 0.001) {
                video.removeEventListener("seeked", commit);
                commit();
            }
        },
        [setTransitioning]
    );

    // ─────────────────────────────────────────────────────────────────────────
    // Scene navigation
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Advances to the next scene by playing the forward video from the current
     * scene's start to its end timestamp.
     */
    const goToNextScene = useCallback(() => {
        const index = currentSceneRef.current;
        if (index >= scenes.length - 1) return;

        const video = forwardVideoRef.current;
        if (!video) return;

        const scene = scenes[index];

        setTransitioning(true);
        reverseVideoRef.current?.pause();

        playUntil(
            video,
            scene.videoStart,
            scene.videoEnd,
            () => finishTransition(index + 1, video, scene.videoEnd),
            // Make the forward video visible only after the seek confirms its
            // position, preventing a flash of a stale frame.
            () => setActiveVideo("forward")
        );
    }, [
        forwardVideoRef,
        reverseVideoRef,
        playUntil,
        finishTransition,
        setTransitioning,
    ]);

    /**
     * Returns to the previous scene by playing the reverse video.
     *
     * Because the reverse file is physically reversed, its timestamps are
     * mirrored: reverseTime = reverseDuration - originalTime.
     * Going from scene N back to scene N-1 plays the reverse video from
     * the mirrored start of scene N to the mirrored start of scene N-1.
     */
    const goToPreviousScene = useCallback(() => {
        const index = currentSceneRef.current;
        if (index <= 0) return;

        const video = reverseVideoRef.current;
        if (!video) return;

        const reverseStart = toReverseTime(scenes[index].videoStart);
        const reverseEnd   = toReverseTime(scenes[index - 1].videoStart);

        setTransitioning(true);
        forwardVideoRef.current?.pause();

        playUntil(
            video,
            reverseStart,
            reverseEnd,
            () => finishTransition(index - 1, video, reverseEnd),
            // Make the reverse video visible only after the seek confirms its
            // position, preventing a flash of the last frame (time = duration).
            () => setActiveVideo("reverse")
        );
    }, [
        reverseVideoRef,
        forwardVideoRef,
        toReverseTime,
        playUntil,
        finishTransition,
        setTransitioning,
    ]);

    return {
        currentSceneIndex,
        currentScene: scenes[currentSceneIndex],

        isTransitioning,
        /** Ref mirror — read by the wheel handler without a render cycle. */
        isTransitioningRef,

        activeVideo,

        goToNextScene,
        goToPreviousScene,

        /** Ref mirror — read by the wheel handler without a render cycle. */
        currentSceneRef,
    };
};