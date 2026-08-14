import { useEffect, useRef } from "react";
import "./ScrollControlledVideo.css";

interface ScrollControlledVideoProps {
    src: string;
    className?: string;
    // Optional: 0 = instant, 1 = very smooth but laggy.
    // Keep below 0.3 for quick response.
    smoothing?: number;
}

const ScrollControlledVideo = ({
    src,
    className = "",
    smoothing = 0.15, // subtle smoothness, but still responsive
}: ScrollControlledVideoProps) => {
    const sectionRef = useRef<HTMLElement | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    const targetTime = useRef(0);
    const animationFrame = useRef<number | null>(null);
    const lastAppliedTime = useRef(0);

    useEffect(() => {
        const section = sectionRef.current;
        const video = videoRef.current;

        if (!section || !video) {
            return;
        }

        video.pause();

        const updateTargetTime = () => {
            const rect = section.getBoundingClientRect();
            const sectionHeight = rect.height;
            const viewportHeight = window.innerHeight;
            const scrollTop = window.scrollY;
            const sectionTop = rect.top + scrollTop;

            // Clamp progress between 0 and 1
            const maxScroll = Math.max(0, sectionHeight - viewportHeight);
            const scrollProgress = maxScroll === 0 ? 0 : Math.max(0, Math.min(1,
                (scrollTop - sectionTop) / maxScroll
            ));

            if (video.duration && !isNaN(video.duration)) {
                targetTime.current = scrollProgress * video.duration;
            }
        };

        const handleScroll = () => {
            updateTargetTime();
        };

        const animate = () => {
            if (!video.duration || isNaN(video.duration)) {
                animationFrame.current = requestAnimationFrame(animate);
                return;
            }

            const current = video.currentTime;
            const target = targetTime.current;

            // Apply smoothing (lerp) – but keep it small for quick response
            const next = current + (target - current) * Math.min(smoothing, 0.5);
            const clamped = Math.max(0, Math.min(video.duration, next));

            // Only update if change is visible
            if (Math.abs(clamped - lastAppliedTime.current) > 0.0001) {
                video.currentTime = clamped;
                lastAppliedTime.current = clamped;
            }

            animationFrame.current = requestAnimationFrame(animate);
        };

        // Initialize
        updateTargetTime();
        animationFrame.current = requestAnimationFrame(animate);

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
            if (animationFrame.current !== null) {
                cancelAnimationFrame(animationFrame.current);
                animationFrame.current = null;
            }
        };
    }, [smoothing, src]);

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
            </div>
        </section>
    );
};

export default ScrollControlledVideo;