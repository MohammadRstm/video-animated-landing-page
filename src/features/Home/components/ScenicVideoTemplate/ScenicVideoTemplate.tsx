import { scenes } from "../../data/scenes";
import { useWalkthrough } from "../../hooks/ui/useWalkthrough";

const ScenicVideoTemplate = () => {

    const {
        forwardVideoRef,
        reverseVideoRef,
        walkthroughRef,

        currentScene,
        currentSceneIndex,

        isTransitioning,
        activeVideo,

        progress,
    } = useWalkthrough();


    return (
        <section
            ref={walkthroughRef}
            className="walkthrough"
        >
            <div className="walkthrough__sticky">

                {/* FORWARD VIDEO */}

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

                {/* REVERSE VIDEO */}

                <video
                    ref={reverseVideoRef}
                    className={`walkthrough__video ${
                        activeVideo === "reverse"
                            ? "walkthrough__video--active"
                            : ""
                    }`}
                    src="/landing_reverse.mp4"
                    muted
                    playsInline
                    preload="auto"
                />

                {/* OVERLAY */}

                <div className="walkthrough__overlay" />

                {/* SCENE */}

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

                {/* PROMPT */}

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

                {/* PROGRESS */}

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
    );
};

export default ScenicVideoTemplate;