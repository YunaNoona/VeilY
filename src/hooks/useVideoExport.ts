import { useRef, useState, useCallback } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import { toPng } from 'html-to-image';
import { toast } from 'sonner';

export const useVideoExport = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [isEncoding, setIsEncoding] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<string>('');
    const ffmpegRef = useRef<FFmpeg | null>(null);
    const stopRequestRef = useRef(false);
    const framesRef = useRef<string[]>([]);

    const loadFFmpeg = async () => {
        if (ffmpegRef.current?.loaded) return ffmpegRef.current;

        const ffmpeg = new FFmpeg();
        ffmpegRef.current = ffmpeg;

        ffmpeg.on('log', ({ message }) => {
            console.log("FFmpeg Log:", message);
        });

        try {
            // Using local ESM assets from /public/ffmpeg/ loaded via toBlobURL.
            // This bypasses Vite's dev-server redirection/interception and CORS/CORP CDN blocks.
            // The assets MUST be the ESM versions (from node_modules/@ffmpeg/core/dist/esm).
            const baseURL = '/ffmpeg';
            await ffmpeg.load({
                coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
                wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
            });
        } catch (err) {
            console.error("Failed to load FFmpeg:", err);
            throw new Error(
                "Could not initialize video engine. Please ensure assets in /public/ffmpeg/ are the ESM versions and RESTART the dev server."
            );
        }

        return ffmpeg;
    };

    const prepareElement = async (element: HTMLElement) => {
        const imgs = Array.from(element.getElementsByTagName('img'));
        const originalSources = new Map<HTMLImageElement, string>();

        if (imgs.length > 0) setStatus(`Checking assets...`);

        for (const img of imgs) {
            const isExternal = img.src && !img.src.startsWith(window.location.origin) && !img.src.startsWith('data:') && !img.src.startsWith('blob:');

            if (isExternal) {
                try {
                    const response = await fetch(img.src, { mode: 'cors' });
                    const blob = await response.blob();
                    const blobUrl = URL.createObjectURL(blob);
                    originalSources.set(img, img.src);
                    img.src = blobUrl;
                } catch (e) {
                    console.error("Failed to warm up image:", img.src, e);
                }
            }
        }

        return () => {
            originalSources.forEach((src, img) => {
                const blobUrl = img.src;
                img.src = src;
                URL.revokeObjectURL(blobUrl);
            });
        };
    };

    const startRecording = useCallback(async (element: HTMLElement) => {
        setIsRecording(true);
        setProgress(0);
        setStatus("Starting...");
        stopRequestRef.current = false;
        framesRef.current = [];

        const cleanup = await prepareElement(element);
        loadFFmpeg().catch(err => console.error("FFmpeg background load failed:", err));

        const fps = 12;
        const interval = 1000 / fps;

        toast.info("Capturing animation... Please stay on this tab.");

        const runCapture = async () => {
            try {
                while (!stopRequestRef.current) {
                    const start = Date.now();
                    try {
                        const dataUrl = await toPng(element, {
                            pixelRatio: 1.0,
                            skipFonts: true,
                            cacheBust: false,
                            backgroundColor: '#ffffff',
                        });

                        if (dataUrl && dataUrl.length > 500) {
                            framesRef.current.push(dataUrl);
                            setStatus(`Capturing frame ${framesRef.current.length}...`);
                        }
                    } catch (err) {
                        console.error("Frame capture failed:", err);
                    }

                    const elapsed = Date.now() - start;
                    const waitTime = Math.max(20, interval - elapsed);
                    await new Promise(resolve => setTimeout(resolve, waitTime));

                    if (framesRef.current.length > 2000) break;
                }
            } finally {
                cleanup();
            }
        };

        runCapture();

        return {
            stop: async () => {
                stopRequestRef.current = true;
                setIsRecording(false);
                return [...framesRef.current];
            }
        };
    }, []);

    const encodeVideo = async (frames: string[], filename: string) => {
        if (!frames || frames.length < 3) {
            toast.error("Recording too short.");
            setIsEncoding(false);
            setStatus("");
            return;
        }

        setIsEncoding(true);
        setStatus("Loading video engine...");

        try {
            const ffmpeg = await loadFFmpeg();

            setStatus("Preparing frames...");
            for (let i = 0; i < frames.length; i++) {
                const base64Data = frames[i].split(',')[1];
                const binaryData = atob(base64Data);
                const uint8Array = new Uint8Array(binaryData.length);
                for (let j = 0; j < binaryData.length; j++) {
                    uint8Array[j] = binaryData.charCodeAt(j);
                }
                await ffmpeg.writeFile(`f${i}.png`, uint8Array);

                if (i % 10 === 0) setProgress(Math.round((i / frames.length) * 40));
            }

            setStatus("Encoding MP4...");
            await ffmpeg.exec([
                '-framerate', '12',
                '-i', 'f%d.png',
                '-c:v', 'libx264',
                '-preset', 'ultrafast',
                '-pix_fmt', 'yuv420p',
                '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
                'output.mp4'
            ]);

            const output = await ffmpeg.readFile('output.mp4');
            const data = (output as any).buffer ? (output as any).buffer : output;
            const url = URL.createObjectURL(new Blob([data], { type: 'video/mp4' }));

            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename}.mp4`;
            a.click();

            // Cleanup FS
            for (let i = 0; i < frames.length; i++) {
                try { await ffmpeg.deleteFile(`f${i}.png`); } catch (e) { }
            }
            try { await ffmpeg.deleteFile('output.mp4'); } catch (e) { }

            toast.success("MP4 Downloaded!");
        } catch (err) {
            console.error("Encoding failed:", err);
            toast.error("Conversion failed.");
        } finally {
            setIsEncoding(false);
            setStatus("");
        }
    };

    return {
        startRecording,
        encodeVideo,
        isRecording,
        isEncoding,
        progress,
        status,
    };
};
