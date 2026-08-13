import { useEffect } from "react";

type Params = {
    walkthroughRef: React.RefObject<HTMLElement | null>;
    /** Ref mirror of currentSceneIndex — always current without a re-render. */
    currentSceneRef: React.MutableRefObject<number>;
    /** Ref mirror of isTransitioning — always current without a re-render. */
    isTransitioningRef: React.MutableRefObject<boolean>;
    sceneCount: number;
    goToNextScene: () => void;
    goToPreviousScene: () => void;
};

/**
 * Translates wheel events into scene navigation commands.
 *
 * Responsible for:
 * - Listening for wheel events on the walkthrough section
 * - Ignoring events while a transition is in progress
 * - Mapping scroll direction to goToNextScene / goToPreviousScene
 *
 * Not responsible for scene logic or video playback.
 *
 * Uses refs (currentSceneRef, isTransitioningRef) instead of state values
 * so the handler always reads the latest value without depending on React's
 * re-render cycle. This prevents duplicate transitions from rapid scroll events
 * that fire between a setState call and the next committed render.
 */
export const useWheelNavigation = ({
    walkthroughRef,
    currentSceneRef,
    isTransitioningRef,
    sceneCount,
    goToNextScene,
    goToPreviousScene,
}: Params) => {
    useEffect(() => {
        const handleWheel = (event: WheelEvent) => {
            const walkthrough = walkthroughRef.current;
            if (!walkthrough) return;

            // Only intercept scroll when the walkthrough fills the viewport.
            const rect = walkthrough.getBoundingClientRect();
            const isFullscreen =
                rect.top <= 0 && rect.bottom >= window.innerHeight;
            if (!isFullscreen) return;

            // Ignore tiny trackpad jitter.
            if (Math.abs(event.deltaY) < 2) return;

            // Block the page from scrolling and ignore input while busy.
            if (isTransitioningRef.current) {
                event.preventDefault();
                return;
            }

            const index = currentSceneRef.current;

            if (event.deltaY > 0 && index < sceneCount - 1) {
                event.preventDefault();
                goToNextScene();
            } else if (event.deltaY < 0 && index > 0) {
                event.preventDefault();
                goToPreviousScene();
            }
        };

        window.addEventListener("wheel", handleWheel, { passive: false });
        return () => window.removeEventListener("wheel", handleWheel);
    }, [
        walkthroughRef,
        currentSceneRef,
        isTransitioningRef,
        sceneCount,
        goToNextScene,
        goToPreviousScene,
    ]);
};