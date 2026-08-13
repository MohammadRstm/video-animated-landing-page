import { useEffect, useRef } from "react";
import { useWheelNavigation } from "./useWheelNavigation";
import { useSceneNavigation } from "./useSceneNavigation";
import { scenes } from "../../data/scenes";

/**
 * Top-level orchestrator for the cinematic walkthrough.
 *
 * Responsible for:
 * - Owning the forward and reverse video DOM refs
 * - Initialising both video elements to their starting positions
 * - Wiring useSceneNavigation and useWheelNavigation together
 * - Exposing the state and refs needed by the view
 *
 * Not responsible for playback logic, scene calculations, or input handling.
 */
export const useWalkthrough = () => {
    const forwardVideoRef = useRef<HTMLVideoElement | null>(null);
    const reverseVideoRef = useRef<HTMLVideoElement | null>(null);
    const walkthroughRef  = useRef<HTMLElement | null>(null);

    const navigation = useSceneNavigation({
        forwardVideoRef,
        reverseVideoRef,
    });

    useWheelNavigation({
        walkthroughRef,
        currentSceneRef:    navigation.currentSceneRef,
        isTransitioningRef: navigation.isTransitioningRef,
        sceneCount:         scenes.length,
        goToNextScene:      navigation.goToNextScene,
        goToPreviousScene:  navigation.goToPreviousScene,
    });

    /**
     * Initialise both video elements once their metadata is available.
     *
     * Forward video: parked at the first scene's start time (0 s).
     * Reverse video: parked at the mirrored position for the same scene,
     *   i.e. reverseDuration - scenes[0].videoStart.
     */
    useEffect(() => {
        const forward = forwardVideoRef.current;
        const reverse = reverseVideoRef.current;
        if (!forward || !reverse) return;

        let forwardReady = false;
        let reverseReady = false;

        const tryInit = () => {
            if (!forwardReady || !reverseReady) return;

            forward.pause();
            reverse.pause();

            forward.currentTime = scenes[0].videoStart;
            reverse.currentTime = reverse.duration - scenes[0].videoStart;
        };

        const onForwardMeta = () => { forwardReady = true; tryInit(); };
        const onReverseMeta = () => { reverseReady = true; tryInit(); };

        // Metadata may already be available if the browser cached the file.
        if (forward.readyState >= 1) forwardReady = true;
        if (reverse.readyState >= 1) reverseReady = true;
        tryInit();

        forward.addEventListener("loadedmetadata", onForwardMeta);
        reverse.addEventListener("loadedmetadata", onReverseMeta);

        return () => {
            forward.removeEventListener("loadedmetadata", onForwardMeta);
            reverse.removeEventListener("loadedmetadata", onReverseMeta);
            forward.pause();
            reverse.pause();
        };
    }, []);

    const progress =
        navigation.currentSceneIndex / (scenes.length - 1);

    return {
        forwardVideoRef,
        reverseVideoRef,
        walkthroughRef,

        currentScene:      navigation.currentScene,
        currentSceneIndex: navigation.currentSceneIndex,

        isTransitioning: navigation.isTransitioning,
        activeVideo:     navigation.activeVideo,

        progress,

        goToNextScene:     navigation.goToNextScene,
        goToPreviousScene: navigation.goToPreviousScene,
    };
};