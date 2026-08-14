import { useEffect, useRef } from "react";
import "./ScrollControlledVideo.css";

interface ScrollControlledVideoProps {
    src: string;
    reversedSrc: string;
    className?: string;
    smoothing?: number;
}

const ScrollControlledVideo = ({
    src,
    reversedSrc,
    className = "",
    smoothing = 0.15,
}: ScrollControlledVideoProps) => {
    const sectionRef = useRef<HTMLElement | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const reversedVideoRef = useRef<HTMLVideoElement | null>(null);

    // "none" lets the first switchToNormal/switchToReverse call actually run,
    // instead of being swallowed by the "already active" guard.
    const activeVideo = useRef<"none" | "normal" | "reverse">("none");

    const scrollVelocity = useRef(0);
    const smoothedVelocity = useRef(0);

    const lastScrollY = useRef(window.scrollY);
    const lastScrollTime = useRef(performance.now());
    const lastScrollEvent = useRef(performance.now());

    const animationFrame = useRef<number | null>(null);

    useEffect(() => {
        const section = sectionRef.current;
        const video = videoRef.current;
        const reversedVideo = reversedVideoRef.current;

        if (!section || !video || !reversedVideo) {
            return;
        }

        let mounted = true;

        video.pause();
        reversedVideo.pause();

        video.currentTime = 0;
        reversedVideo.currentTime = 0;

        activeVideo.current = "none";

        // Start with the normal video visible, reversed video hidden underneath.
        video.style.opacity = "1";
        reversedVideo.style.opacity = "0";

        const switchToNormal = () => {
            // Only re-sync time and swap visibility on an actual track
            // change — this part is correctly skippable.
            if (activeVideo.current !== "normal") {
                /*
                 * The reverse video is encoded backwards.
                 *
                 * Read progress from the video that was ACTUALLY playing
                 * (reversedVideo), and write the synced time to the video
                 * that's about to resume (video). Previously this read/wrote
                 * the wrong pair, so switching back to forward played from a
                 * stale position instead of where the reverse scroll left off.
                 *
                 * If the reverse video is at 3s out of 10s:
                 * reverseProgress = 3 / 10 = 0.3
                 * normal position = (1 - 0.3) * normalDuration
                 */
                if (
                    Number.isFinite(video.duration) &&
                    Number.isFinite(reversedVideo.duration) &&
                    reversedVideo.duration > 0
                ) {
                    const reverseProgress =
                        reversedVideo.currentTime / reversedVideo.duration;

                    video.currentTime =
                        (1 - reverseProgress) * video.duration;
                }

                reversedVideo.pause();

                // Swap visibility imperatively — activeVideo is a ref, so
                // mutating it does not trigger a re-render, and both
                // <video> elements are stacked in the DOM. Without this,
                // whichever video is on top in CSS is the only one ever
                // seen.
                video.style.opacity = "1";
                reversedVideo.style.opacity = "0";

                activeVideo.current = "normal";
            }

            // Must run every time scrolling-down resumes, NOT just on an
            // actual track switch. The STOPPED branch below calls
            // video.pause() directly without touching activeVideo, so on
            // the second scroll-down (scroll -> stop -> scroll again)
            // activeVideo.current is already "normal" and the block above
            // is skipped entirely — if play() lived only in there, the
            // paused video would never resume.
            if (video.paused) {
                video.play().catch(() => {});
            }
        };

        const switchToReverse = () => {
            // Only re-sync time and swap visibility on an actual track
            // change — this part is correctly skippable.
            if (activeVideo.current !== "reverse") {
                /*
                 * Calculate the current progress of the normal video.
                 *
                 * Example:
                 *
                 * normal video:
                 * 0% ─────────────── 100%
                 *              ↑
                 *             70%
                 *
                 * reverse video:
                 * 0% ─────────────── 100%
                 *  ↑
                 * 30%
                 */
                if (
                    Number.isFinite(video.duration) &&
                    Number.isFinite(reversedVideo.duration) &&
                    video.duration > 0
                ) {
                    const normalProgress =
                        video.currentTime / video.duration;

                    reversedVideo.currentTime =
                        (1 - normalProgress) * reversedVideo.duration;
                }

                video.pause();

                reversedVideo.style.opacity = "1";
                video.style.opacity = "0";

                activeVideo.current = "reverse";
            }

            // Must run every time scrolling-up resumes, not just on an
            // actual track switch — same reasoning as switchToNormal
            // above: the STOPPED branch pauses reversedVideo directly
            // without resetting activeVideo, so a second scroll-up after
            // stopping would otherwise never call play() again.
            if (reversedVideo.paused) {
                reversedVideo.play().catch(() => {});
            }
        };

        const handleScroll = () => {
            const now = performance.now();
            const currentScrollY = window.scrollY;

            const deltaY = currentScrollY - lastScrollY.current;
            const deltaTime = Math.max(now - lastScrollTime.current, 1);

            const velocity = deltaY / deltaTime;

            scrollVelocity.current = velocity;

            lastScrollY.current = currentScrollY;
            lastScrollTime.current = now;
            lastScrollEvent.current = now;
        };

        const animate = () => {
            if (!mounted) {
                return;
            }

            const now = performance.now();

            /*
             * Detect when scrolling has stopped.
             */
            const timeSinceScroll = now - lastScrollEvent.current;

            if (timeSinceScroll > 50) {
                scrollVelocity.current *= 0.85;

                if (Math.abs(scrollVelocity.current) < 0.001) {
                    scrollVelocity.current = 0;
                }
            }

            /*
             * Smooth velocity.
             */
            smoothedVelocity.current +=
                (scrollVelocity.current - smoothedVelocity.current) *
                smoothing;

            const velocity = smoothedVelocity.current;

            /*
             * STOPPED
             */
            if (Math.abs(velocity) < 0.005) {
                video.pause();
                reversedVideo.pause();
            }

            /*
             * SCROLLING DOWN
             */
            else if (velocity > 0) {
                switchToNormal();

                const playbackRate = Math.min(
                    Math.max(velocity * 100, 0.5),
                    3
                );

                video.playbackRate = playbackRate;
            }

            /*
             * SCROLLING UP
             */
            else {
                switchToReverse();

                const playbackRate = Math.min(
                    Math.max(Math.abs(velocity) * 100, 0.5),
                    3
                );

                reversedVideo.playbackRate = playbackRate;
            }

            animationFrame.current = requestAnimationFrame(animate);
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        animationFrame.current = requestAnimationFrame(animate);

        return () => {
            mounted = false;

            window.removeEventListener("scroll", handleScroll);

            if (animationFrame.current !== null) {
                cancelAnimationFrame(animationFrame.current);
                animationFrame.current = null;
            }

            video.pause();
            reversedVideo.pause();
        };
    }, [smoothing, src, reversedSrc]);

    return (
        <section
            ref={sectionRef}
            className={`scroll-video ${className}`}
        >
            <div className="scroll-video__sticky">
                <video
                    ref={videoRef}
                    className="scroll-video__element"
                    src={src}
                    muted
                    playsInline
                    preload="auto"
                />

                <video
                    ref={reversedVideoRef}
                    className="scroll-video__element scroll-video__element--reverse"
                    src={reversedSrc}
                    muted
                    playsInline
                    preload="auto"
                />
            </div>
        </section>
    );
};

export default ScrollControlledVideo;