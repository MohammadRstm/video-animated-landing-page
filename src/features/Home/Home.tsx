import { useEffect, useRef, useState } from "react";
import "./Home.css";

type Scene = {
    start: number;
    end: number;
    title: string;
    description: string;
};

const scenes: Scene[] = [
    {
        start: 0,
        end: 0.2,
        title: "Welcome Home",
        description: "Step inside and explore the space.",
    },
    {
        start: 0.2,
        end: 0.42,
        title: "Living Room",
        description: "A space designed for comfort and conversation.",
    },
    {
        start: 0.42,
        end: 0.64,
        title: "Dining Area",
        description: "Where the home comes together.",
    },
    {
        start: 0.64,
        end: 0.82,
        title: "The Kitchen",
        description: "Clean lines, natural materials, timeless design.",
    },
    {
        start: 0.82,
        end: 1,
        title: "Your Space",
        description: "Every detail has a story.",
    },
];

const Home = () => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const walkthroughRef = useRef<HTMLElement | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const targetProgressRef = useRef(0);

    const [progress, setProgress] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (!walkthroughRef.current) return;

            const section = walkthroughRef.current;
            const rect = section.getBoundingClientRect();

            const scrollableDistance =
                section.offsetHeight - window.innerHeight;

            if (scrollableDistance <= 0) return;

            const traveled = Math.min(
                Math.max(-rect.top, 0),
                scrollableDistance
            );

            const nextProgress = traveled / scrollableDistance;

            targetProgressRef.current = nextProgress;

            if (nextProgress > 0.005) {
                setHasStarted(true);
            }

            if (animationFrameRef.current !== null) {
                cancelAnimationFrame(animationFrameRef.current);
            }

            animationFrameRef.current = requestAnimationFrame(() => {
                const video = videoRef.current;

                if (!video || !Number.isFinite(video.duration)) {
                    return;
                }

                const targetTime = nextProgress * video.duration;

                video.currentTime = targetTime;
                setProgress(nextProgress);
            });
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);

            if (animationFrameRef.current !== null) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, []);

    const currentScene =
        scenes.find(
            (scene) =>
                progress >= scene.start &&
                progress <= scene.end
        ) ?? scenes[0];

    return (
        <main className="home">
            <section className="intro">
                <div className="intro__content">
                    <span className="intro__eyebrow">
                        ARCHITECTURE • INTERIORS • LIVING
                    </span>

                    <h1>
                        A home is more
                        <br />
                        than four walls.
                    </h1>

                    <p>
                        Explore every corner of the space through a cinematic
                        journey controlled entirely by your scroll.
                    </p>

                    <div className="intro__scroll">
                        <span className="intro__scroll-line" />
                        <span>
                            Scroll to explore
                        </span>
                    </div>
                </div>
            </section>

            <section
                ref={walkthroughRef}
                className="walkthrough"
            >
                <div className="walkthrough__sticky">
                    <video
                        ref={videoRef}
                        className="walkthrough__video"
                        src="/landing.mp4"
                        muted
                        playsInline
                        preload="auto"
                    />

                    <div className="walkthrough__overlay" />

                    <div className="walkthrough__scene">
                        <span className="walkthrough__scene-number">
                            0{scenes.indexOf(currentScene) + 1}
                        </span>

                        <h2>{currentScene.title}</h2>

                        <p>{currentScene.description}</p>
                    </div>

                    {!hasStarted && (
                        <div className="walkthrough__prompt">
                            <div className="walkthrough__prompt-icon">
                                ↓
                            </div>

                            <span>
                                Start scrolling
                            </span>
                        </div>
                    )}

                    <div className="walkthrough__progress">
                        <div
                            className="walkthrough__progress-bar"
                            style={{
                                transform: `scaleX(${progress})`,
                            }}
                        />
                    </div>

                    <div className="walkthrough__counter">
                        {Math.round(progress * 100)}%
                    </div>
                </div>
            </section>

            <section className="closing">
                <div className="closing__content">
                    <span>THE JOURNEY CONTINUES</span>

                    <h2>
                        Every detail
                        <br />
                        matters.
                    </h2>

                    <p>
                        A space designed to be experienced, not simply seen.
                    </p>
                </div>
            </section>
        </main>
    );
};

export default Home;