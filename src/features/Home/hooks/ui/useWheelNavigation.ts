import { useEffect } from "react";

type Params = {
    walkthroughRef: React.RefObject<HTMLElement | null>;
    currentSceneRef: React.MutableRefObject<number>;
    isTransitioning: boolean;
    sceneCount: number;

    goToNextScene: () => void;
    goToPreviousScene: () => void;
};

/**
 * A dumb hook only responsible for:
 * Converting wheel direction into goToNextScene() or goToPreviousScene().
 */

export const useWheelNavigation = ({
    walkthroughRef,
    currentSceneRef,
    isTransitioning,
    sceneCount,
    goToNextScene,
    goToPreviousScene,
}: Params) => {
    useEffect(() => {
        const handleWheel = (
            event: WheelEvent
        ) => {
            const walkthrough =
                walkthroughRef.current;

            if (!walkthrough) {
                return;
            }

            const rect =
                walkthrough.getBoundingClientRect();

            const isVisible =
                rect.top <= 0 &&
                rect.bottom >=
                    window.innerHeight;

            if (!isVisible) {
                return;
            }

            if (
                Math.abs(event.deltaY) < 2
            ) {
                return;
            }

            const currentIndex =
                currentSceneRef.current;

            /*
             * One wheel gesture = one scene.
             */
            if (isTransitioning) {
                event.preventDefault();
                return;
            }

            /*
             * DOWN
             */
            if (event.deltaY > 0) {
                if (
                    currentIndex >=
                    sceneCount - 1
                ) {
                    return;
                }

                event.preventDefault();

                goToNextScene();

                return;
            }

            /*
             * UP
             */
            if (event.deltaY < 0) {
                if (currentIndex <= 0) {
                    return;
                }

                event.preventDefault();

                goToPreviousScene();
            }
        };

        window.addEventListener(
            "wheel",
            handleWheel,
            {
                passive: false,
            }
        );

        return () => {
            window.removeEventListener(
                "wheel",
                handleWheel
            );
        };
    }, [
        walkthroughRef,
        currentSceneRef,
        isTransitioning,
        sceneCount,
        goToNextScene,
        goToPreviousScene,
    ]);
};