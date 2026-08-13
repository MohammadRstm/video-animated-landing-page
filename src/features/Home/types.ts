export type Scene = {
    id: string;
    videoStart: number;
    videoEnd: number;
    title: string;
    description: string;
};

export type VideoWithFrameCallback =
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