import {
    useEffect,
    useRef,
} from "react";
import { useWheelNavigation } from "./useWheelNavigation";
import { useSceneNavigation } from "./useSceneNavigation"; 
import { scenes } from "../../data/scenes";

/**
 * Orchestrator hook
 */

export const useWalkthrough = () => {
    const forwardVideoRef =
        useRef<HTMLVideoElement | null>(
            null
        );

    const reverseVideoRef =
        useRef<HTMLVideoElement | null>(
            null
        );

    const walkthroughRef =
        useRef<HTMLElement | null>(
            null
        );

    /*
     * Scene navigation
     */
    const navigation =
        useSceneNavigation({
            forwardVideoRef,
            reverseVideoRef,
        });

    /*
     * Wheel navigation
     */
    useWheelNavigation({
        walkthroughRef,

        currentSceneRef:
            navigation.currentSceneRef,

        isTransitioning:
            navigation.isTransitioning,

        sceneCount:
            scenes.length,

        goToNextScene:
            navigation.goToNextScene,

        goToPreviousScene:
            navigation.goToPreviousScene,
    });

    /*
     * Initialize both videos.
     */
    useEffect(() => {
        const forward =
            forwardVideoRef.current;

        const reverse =
            reverseVideoRef.current;

        if (!forward || !reverse) {
            return;
        }

        const initialize = () => {
            forward.pause();
            reverse.pause();

            forward.currentTime =
                scenes[0].videoStart;

            if (
                Number.isFinite(
                    reverse.duration
                )
            ) {
                reverse.currentTime =
                    reverse.duration -
                    scenes[0].videoStart;
            }
        };

        if (
            forward.readyState >= 1 &&
            reverse.readyState >= 1
        ) {
            initialize();
        }

        forward.addEventListener(
            "loadedmetadata",
            initialize
        );

        reverse.addEventListener(
            "loadedmetadata",
            initialize
        );

        return () => {
            forward.removeEventListener(
                "loadedmetadata",
                initialize
            );

            reverse.removeEventListener(
                "loadedmetadata",
                initialize
            );

            forward.pause();
            reverse.pause();
        };
    }, []);

    const progress =
        navigation.currentSceneIndex /
        (scenes.length - 1);

    return {
        /*
         * DOM refs
         */
        forwardVideoRef,
        reverseVideoRef,
        walkthroughRef,

        /*
         * Scene
         */
        currentScene:
            navigation.currentScene,

        currentSceneIndex:
            navigation.currentSceneIndex,

        /*
         * Animation state
         */
        isTransitioning:
            navigation.isTransitioning,

        activeVideo:
            navigation.activeVideo,

        /*
         * UI
         */
        progress,

        /*
         * Scene actions
         */
        goToNextScene:
            navigation.goToNextScene,

        goToPreviousScene:
            navigation.goToPreviousScene,
    };
};