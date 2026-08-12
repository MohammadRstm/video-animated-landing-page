import { useCallback, useEffect, useRef, useState } from "react";
import "./Home.css";

type Scene = {
    id: string;
    videoStart: number;
    videoEnd: number;
    title: string;
    description: string;
};

type VideoWithFrameCallback =
HTMLVideoElement & {
    requestVideoFrameCallback?: (
        callback: (
            now: number,
            metadata: {
                mediaTime: number;
                presentedFrames: number;
            }
        ) => void
    ) => number;

    cancelVideoFrameCallback?: (
        handle: number
    ) => void;
};      

const scenes: Scene[] = [
    {
        id: "patio",
        videoStart: 0,
        videoEnd: 5.8,
        title: "The Outdoor Lounge",
        description:
            "An open-air space designed for slow mornings and long evenings.",
    },
    {
        id: "courtyard",
        videoStart: 5.8,
        videoEnd: 11.9,
        title: "The Courtyard",
        description:
            "A private passage connecting the outdoor and indoor spaces.",
    },
    {
        id: "living-room",
        videoStart: 11.9,
        videoEnd: 14.2,
        title: "The Living Space",
        description:
            "Warm materials and clean lines come together in the heart of the home.",
    },
    {
        id: "staircase",
        videoStart: 14.2,
        videoEnd: 16.7,
        title: "The Staircase",
        description:
            "Marble steps illuminated by subtle architectural lighting.",
    },
    {
        id: "upper-hall",
        videoStart: 16.7,
        videoEnd: 20.5,
        title: "The Upper Floor",
        description:
            "A quiet transition through the home's private spaces.",
    },
    {
        id: "dressing",
        videoStart: 20.5,
        videoEnd: 22.6,
        title: "The Dressing Area",
        description:
            "Custom woodwork and a dedicated vanity create a calm retreat.",
    },
    {
        id: "bedroom",
        videoStart: 22.6,
        videoEnd: 27.3,
        title: "The Bedroom",
        description:
            "A private space framed by warm wood, soft lighting and natural light.",
    },
];

const Home = () => {
    /*
     * ============================================================
     * VIDEO REFS
     * ============================================================
     */

    const forwardVideoRef =
        useRef<HTMLVideoElement | null>(null);

    const reverseVideoRef =
        useRef<HTMLVideoElement | null>(null);

    const walkthroughRef =
        useRef<HTMLElement | null>(null);

    /*
     * ============================================================
     * SCENE STATE
     * ============================================================
     */

    const currentSceneRef = useRef(0);

    const isTransitioningRef =
        useRef(false);

    const mountedRef =
        useRef(true);

    const [currentSceneIndex, setCurrentSceneIndex] =
        useState(0);

    const [isTransitioning, setIsTransitioning] =
        useState(false);

    /*
     * Which video is currently visible.
     *
     * "forward" = landing.mp4
     * "reverse" = landing-reverse.mp4
     */
    const [activeVideo, setActiveVideo] =
        useState<"forward" | "reverse">(
            "forward"
        );

    const currentScene =
        scenes[currentSceneIndex];

    /*
     * ============================================================
     * REVERSE TIMESTAMP
     * ============================================================
     *
     * If the original video is:
     *
     * 0 ----------------------------- 27.3
     *
     * The reverse video is:
     *
     * 27.3 -------------------------- 0
     *
     * Therefore:
     *
     * original 0    -> reverse 27.3
     * original 5.8  -> reverse 21.5
     * original 11.9 -> reverse 15.4
     *
     * The reverse video itself still plays FORWARD.
     */
    const getReverseTime = useCallback(
        (originalTime: number) => {
            const reverseVideo =
                reverseVideoRef.current;

            if (!reverseVideo) {
                return 0;
            }

            const duration =
                reverseVideo.duration;

            if (!Number.isFinite(duration)) {
                return 0;
            }

            return Math.max(
                0,
                Math.min(
                    duration,
                    duration - originalTime
                )
            );
        },
        []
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

        const finalize = () => {
            video.removeEventListener(
                "seeked",
                finalize
            );

            console.log(
                "[FINAL FRAME]",
                {
                    requested: finalTime,
                    actual: video.currentTime,
                    difference:
                        video.currentTime -
                        finalTime,
                }
            );

            currentSceneRef.current =
                nextSceneIndex;

            setCurrentSceneIndex(
                nextSceneIndex
            );

            isTransitioningRef.current =
                false;

            setIsTransitioning(false);
        };

        video.addEventListener(
            "seeked",
            finalize
        );

        video.currentTime = finalTime;
    },
    []
);



    const playUntil = useCallback(
        (
            video: HTMLVideoElement,
            startTime: number,
            endTime: number,
            onComplete: () => void
        ) => {
            video.pause();

            /*
            * Start exactly at the scene boundary.
            */
            video.currentTime = startTime;

            const frameVideo =
                video as VideoWithFrameCallback;

            let frameCallbackId: number | null =
                null;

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

                /*
                * Stop native playback immediately.
                */
                video.pause();

                /*
                * Now put the video EXACTLY at
                * the scene boundary.
                */
                video.currentTime = endTime;

                console.log(
                    "[VIDEO FINISH]",
                    {
                        startTime,
                        target: endTime,
                        currentTime:
                            video.currentTime,
                    }
                );

                onComplete();
            };

            /*
            * ========================================================
            * MODERN BROWSER PATH
            * ========================================================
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

                    console.log(
                        "[FRAME]",
                        {
                            mediaTime:
                                metadata.mediaTime,
                            target: endTime,
                            difference:
                                metadata.mediaTime -
                                endTime,
                            presentedFrames:
                                metadata.presentedFrames,
                        }
                    );

                    /*
                    * The actual rendered video frame
                    * has reached our scene boundary.
                    */
                    if (
                        metadata.mediaTime >=
                        endTime
                    ) {
                        finish();
                        return;
                    }

                    /*
                    * Ask for the next actual video frame.
                    */
                    frameCallbackId =
                        frameVideo.requestVideoFrameCallback(
                            checkFrame
                        );
                };

                /*
                * Start watching actual rendered frames.
                */
                frameCallbackId =
                    frameVideo.requestVideoFrameCallback(
                        checkFrame
                    );

                /*
                * Start REAL video playback.
                */
                video
                    .play()
                    .catch((error) => {
                        console.error(
                            "Video playback failed:",
                            error
                        );

                        cleanup();
                        isTransitioningRef.current =
                            false;

                        setIsTransitioning(false);
                    });

                return;
            }

            /*
            * ========================================================
            * FALLBACK
            * ========================================================
            *
            * Older browsers don't support
            * requestVideoFrameCallback.
            *
            * Use timeupdate as fallback.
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

            video
                .play()
                .catch((error) => {
                    console.error(
                        "Video playback failed:",
                        error
                    );

                    video.removeEventListener(
                        "timeupdate",
                        handleTimeUpdate
                    );

                    isTransitioningRef.current =
                        false;

                    setIsTransitioning(false);
                });
        },
        []
    );


    /*
     * ============================================================
     * PLAY FORWARD
     * ============================================================
     *
     * Uses the actual browser video playback engine.
     *
     * Example:
     *
     * Scene 1 -> Scene 2
     *
     * 0 → 5.8
     *
     * Scene 2 -> Scene 3
     *
     * 5.8 → 11.9
     */
const playForward = useCallback(
    (
        sceneIndex: number,
        onComplete: () => void
    ) => {
        const video =
            forwardVideoRef.current;

        if (!video) {
            return;
        }

        const scene =
            scenes[sceneIndex];

        setActiveVideo("forward");

        reverseVideoRef.current?.pause();

        playUntil(
            video,
            scene.videoStart,
            scene.videoEnd,
            () => {
                finishTransition(
                    sceneIndex + 1,
                    video,
                    scene.videoEnd
                );

                onComplete();
            }
        );
    },
    [
        playUntil,
        finishTransition,
    ]
);

    /*
     * ============================================================
     * PLAY BACKWARD
     * ============================================================
     *
     * IMPORTANT:
     *
     * We are NOT playing an HTML video backwards.
     *
     * We are playing a physically reversed video FORWARD.
     *
     * Example:
     *
     * Current scene:
     *
     * original = 11.9
     *
     * Previous scene:
     *
     * original = 5.8
     *
     * Reverse video:
     *
     * 27.3 - 11.9 = 15.4
     *
     * 27.3 - 5.8 = 21.5
     *
     * So we simply:
     *
     * 15.4 → 21.5
     *
     * using normal video.play().
     */
const playBackward = useCallback(
    (
        currentSceneIndex: number,
        onComplete: () => void
    ) => {
        const video =
            reverseVideoRef.current;

        if (!video) {
            return;
        }

        const currentScene =
            scenes[currentSceneIndex];

        const previousScene =
            scenes[
                currentSceneIndex - 1
            ];

        setActiveVideo("reverse");

        forwardVideoRef.current?.pause();

        const reverseStart =
            getReverseTime(
                currentScene.videoStart
            );

        const reverseEnd =
            getReverseTime(
                previousScene.videoStart
            );

        console.log(
            "[REVERSE TRANSITION]",
            {
                originalStart:
                    currentScene.videoStart,

                originalEnd:
                    previousScene.videoStart,

                reverseStart,
                reverseEnd,

                reverseDuration:
                    video.duration,
            }
        );

        playUntil(
            video,
            reverseStart,
            reverseEnd,
            () => {
                finishTransition(
                    currentSceneIndex - 1,
                    video,
                    reverseEnd
                );

                onComplete();
            }
        );
    },
    [
        playUntil,
        getReverseTime,
        finishTransition,
    ]
);

    /*
     * ============================================================
     * NEXT SCENE
     * ============================================================
     */

    const goToNextScene =
        useCallback(() => {
            const currentIndex =
                currentSceneRef.current;

            if (
                currentIndex >=
                scenes.length - 1
            ) {
                return;
            }

            isTransitioningRef.current =
                true;

            setIsTransitioning(true);

            playForward(
                currentIndex,
                () => {
                    /*
                     * Nothing else needed.
                     *
                     * playForward already updates
                     * the scene index.
                     */
                }
            );
        }, [playForward]);

    /*
     * ============================================================
     * PREVIOUS SCENE
     * ============================================================
     */

    const goToPreviousScene =
        useCallback(() => {
            const currentIndex =
                currentSceneRef.current;

            if (currentIndex <= 0) {
                return;
            }

            isTransitioningRef.current =
                true;

            setIsTransitioning(true);

            playBackward(
                currentIndex,
                () => {
                    /*
                     * Nothing else needed.
                     *
                     * playBackward already updates
                     * the scene index.
                     */
                }
            );
        }, [playBackward]);

    /*
     * ============================================================
     * INITIALIZE VIDEOS
     * ============================================================
     */

    useEffect(() => {
        mountedRef.current = true;

        const forward =
            forwardVideoRef.current;

        const reverse =
            reverseVideoRef.current;

        if (!forward || !reverse) {
            return;
        }

        const initialize = () => {
            /*
             * Forward video starts at original 0.
             */
            forward.pause();

            forward.currentTime =
                scenes[0].videoStart;

            /*
             * Reverse video starts at the
             * corresponding final position.
             *
             * We don't actually show it yet.
             */
            reverse.pause();

            if (
                Number.isFinite(
                    reverse.duration
                )
            ) {
                reverse.currentTime =
                    getReverseTime(
                        scenes[0].videoStart
                    );
            }
        };

        if (
            forward.readyState >= 1 &&
            reverse.readyState >= 1
        ) {
            initialize();
        }

        const handleForwardMetadata =
            () => {
                if (
                    reverse.readyState >=
                    1
                ) {
                    initialize();
                }
            };

        const handleReverseMetadata =
            () => {
                if (
                    forward.readyState >=
                    1
                ) {
                    initialize();
                }
            };

        forward.addEventListener(
            "loadedmetadata",
            handleForwardMetadata
        );

        reverse.addEventListener(
            "loadedmetadata",
            handleReverseMetadata
        );

        return () => {
            mountedRef.current = false;

            forward.removeEventListener(
                "loadedmetadata",
                handleForwardMetadata
            );

            reverse.removeEventListener(
                "loadedmetadata",
                handleReverseMetadata
            );

            forward.pause();
            reverse.pause();
        };
    }, [getReverseTime]);

    /*
     * ============================================================
     * WHEEL CONTROL
     * ============================================================
     */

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

            /*
             * Only control the wheel while the
             * walkthrough occupies the viewport.
             */
            const isWalkthroughVisible =
                rect.top <= 0 &&
                rect.bottom >=
                    window.innerHeight;

            if (!isWalkthroughVisible) {
                return;
            }

            /*
             * Ignore tiny trackpad noise.
             */
            if (
                Math.abs(event.deltaY) < 2
            ) {
                return;
            }

            const currentIndex =
                currentSceneRef.current;

            /*
             * ====================================================
             * TRANSITION IN PROGRESS
             * ====================================================
             *
             * Consume every additional wheel event.
             *
             * One scroll = one scene.
             */
            if (
                isTransitioningRef.current
            ) {
                event.preventDefault();
                return;
            }

            /*
             * ====================================================
             * DOWN
             * ====================================================
             */

            if (event.deltaY > 0) {
                /*
                 * At the final scene, allow normal
                 * page scrolling.
                 */
                if (
                    currentIndex >=
                    scenes.length - 1
                ) {
                    return;
                }

                event.preventDefault();

                goToNextScene();

                return;
            }

            /*
             * ====================================================
             * UP
             * ====================================================
             */

            if (event.deltaY < 0) {
                /*
                 * At the first scene, allow normal
                 * page scrolling.
                 */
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
        goToNextScene,
        goToPreviousScene,
    ]);

    /*
     * ============================================================
     * PROGRESS
     * ============================================================
     */

    const progress =
        currentSceneIndex /
        (scenes.length - 1);

    return (
        <main className="home">
            <section
                ref={walkthroughRef}
                className="walkthrough"
            >
                <div className="walkthrough__sticky">
                    {/* =========================================
                        FORWARD VIDEO
                    ========================================= */}

                    <video
                        ref={forwardVideoRef}
                        className={`walkthrough__video ${
                            activeVideo === "forward"
                                ? "walkthrough__video--active"
                                : ""
                        }`}
                        src="/landing.mp4"
                        muted
                        playsInline
                        preload="auto"
                    />

                    {/* =========================================
                        REVERSE VIDEO
                    ========================================= */}

                    <video
                        ref={reverseVideoRef}
                        className={`walkthrough__video ${
                            activeVideo === "reverse"
                                ? "walkthrough__video--active"
                                : ""
                        }`}
                        src="/landing-reverse.mp4"
                        muted
                        playsInline
                        preload="auto"
                    />

                    <div className="walkthrough__overlay" />

                    {/* =========================================
                        SCENE CONTENT
                    ========================================= */}

                    <div
                        className={`walkthrough__scene ${
                            isTransitioning
                                ? "walkthrough__scene--animating"
                                : ""
                        }`}
                    >
                        <span className="walkthrough__scene-number">
                            {String(
                                currentSceneIndex + 1
                            ).padStart(2, "0")}{" "}
                            /{" "}
                            {String(
                                scenes.length
                            ).padStart(2, "0")}
                        </span>

                        <h2>
                            {currentScene.title}
                        </h2>

                        <p>
                            {currentScene.description}
                        </p>
                    </div>

                    {/* =========================================
                        SCROLL PROMPT
                    ========================================= */}

                    {currentSceneIndex === 0 &&
                        !isTransitioning && (
                            <div className="walkthrough__prompt">
                                <div className="walkthrough__prompt-icon">
                                    ↓
                                </div>

                                <span>
                                    Scroll to explore
                                </span>
                            </div>
                        )}

                    {/* =========================================
                        PROGRESS
                    ========================================= */}

                    <div className="walkthrough__progress">
                        <div
                            className="walkthrough__progress-bar"
                            style={{
                                transform: `scaleX(${progress})`,
                            }}
                        />
                    </div>
                </div>
            </section>

            {/* =============================================
                CLOSING
            ============================================= */}

            <section className="closing">
                <div className="closing__content">
                    <span>
                        THE JOURNEY CONTINUES
                    </span>

                    <h2>
                        Every detail
                        <br />
                        matters.
                    </h2>

                    <p>
                        A space designed to be
                        experienced, not simply seen.
                    </p>
                </div>
            </section>
        </main>
    );
};

export default Home;