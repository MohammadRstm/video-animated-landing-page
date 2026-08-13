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

/*
    This hook handles scene transitions smoothly, plays video using useVideoPlayBack and handles
    transitions between point A & B
*/

export const useSceneNavigation = (
    {
        forwardVideoRef,
        reverseVideoRef,
    }: VideoRefs
) => {
    const currentSceneRef = useRef(0);

    const [currentSceneIndex, setCurrentSceneIndex] =
        useState(0);

    const [isTransitioning, setIsTransitioning] =
        useState(false);

    const [activeVideo, setActiveVideo] =
        useState<"forward" | "reverse">(
            "forward"
        );

    const {
        playUntil,
    } = useVideoPlayback();

    /*
     * ============================================================
     * REVERSE TIME
     * ============================================================
     */

    const getReverseTime = useCallback(
        (originalTime: number) => {
            const video =
                reverseVideoRef.current;

            if (!video) {
                return 0;
            }

            if (
                !Number.isFinite(
                    video.duration
                )
            ) {
                return 0;
            }

            return Math.max(
                0,
                Math.min(
                    video.duration,
                    video.duration - originalTime
                )
            );
        },
        [reverseVideoRef]
    );

    /*
     * ============================================================
     * FINISH TRANSITION
     * ============================================================
     */

    const finishTransition = useCallback(
        (
            nextSceneIndex: number,
            video: HTMLVideoElement,
            finalTime: number
        ) => {
            video.pause();

            video.currentTime = finalTime;

            currentSceneRef.current =
                nextSceneIndex;

            setCurrentSceneIndex(
                nextSceneIndex
            );

            setIsTransitioning(false);
        },
        []
    );

    /*
     * ============================================================
     * NEXT
     * ============================================================
     */

    const goToNextScene = useCallback(() => {
        const index =
            currentSceneRef.current;

        if (
            index >=
            scenes.length - 1
        ) {
            return;
        }

        const video =
            forwardVideoRef.current;

        if (!video) {
            return;
        }

        const scene =
            scenes[index];

        setIsTransitioning(true);
        setActiveVideo("forward");

        reverseVideoRef.current?.pause();

        playUntil(
            video,
            scene.videoStart,
            scene.videoEnd,
            () => {
                finishTransition(
                    index + 1,
                    video,
                    scene.videoEnd
                );
            }
        );
    }, [
        forwardVideoRef,
        reverseVideoRef,
        playUntil,
        finishTransition,
    ]);

    /*
     * ============================================================
     * PREVIOUS
     * ============================================================
     */

    const goToPreviousScene =
        useCallback(() => {
            const index =
                currentSceneRef.current;

            if (index <= 0) {
                return;
            }

            const video =
                reverseVideoRef.current;

            if (!video) {
                return;
            }

            const currentScene =
                scenes[index];

            const previousScene =
                scenes[index - 1];

            const reverseStart =
                getReverseTime(
                    currentScene.videoStart
                );

            const reverseEnd =
                getReverseTime(
                    previousScene.videoStart
                );

            setIsTransitioning(true);
            setActiveVideo("reverse");

            forwardVideoRef.current?.pause();

            playUntil(
                video,
                reverseStart,
                reverseEnd,
                () => {
                    finishTransition(
                        index - 1,
                        video,
                        reverseEnd
                    );
                }
            );
        }, [
            reverseVideoRef,
            forwardVideoRef,
            getReverseTime,
            playUntil,
            finishTransition,
        ]);

    return {
        currentSceneIndex,
        currentScene:
            scenes[currentSceneIndex],

        isTransitioning,

        activeVideo,

        goToNextScene,
        goToPreviousScene,

        currentSceneRef,
    };
};