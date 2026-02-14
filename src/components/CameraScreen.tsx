import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { Camera, AlertCircle } from 'lucide-react';
import useCamera from '../hooks/useCamera';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model';

const CameraScreen: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const navigate = useNavigate();
    const { stream, error: cameraError, startCamera, stopCamera } = useCamera();
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [isFaceDetected, setIsFaceDetected] = useState(false);
    const [detectionError, setDetectionError] = useState<string | null>(null);

    // Load models on mount
    useEffect(() => {
        const loadModels = async () => {
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    // We load these for validation later, but might as well load them now
                    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL), // landmark 68 for angle
                    // faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL) // needed for matching later
                ]);
                setIsModelLoaded(true);
            } catch (err) {
                console.error("Failed to load models", err);
                setDetectionError("Failed to load face detection models. Please refresh.");
            }
        };
        loadModels();
    }, []);

    // Start camera when component mounts
    useEffect(() => {
        console.log("CameraScreen mounted, starting camera...");
        startCamera();
        return () => {
            console.log("CameraScreen unmounting, stopping camera...");
            stopCamera();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run once on mount

    // Attach stream to video
    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    // Real-time detection loop
    useEffect(() => {
        let interval: NodeJS.Timeout;

        const detect = async () => {
            if (!isModelLoaded || !videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

            const options = new faceapi.TinyFaceDetectorOptions();
            const detection = await faceapi.detectSingleFace(videoRef.current, options);

            setIsFaceDetected(!!detection);
        };

        if (isModelLoaded && stream) {
            interval = setInterval(detect, 500); // Check every 500ms for performance
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isModelLoaded, stream]);

    const handleCapture = async () => {
        console.log("Capture button clicked");
        if (!videoRef.current) {
            console.error("No video ref found");
            return;
        }

        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Flip horizontally if using user facing camera (mirror effect)
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Validate face
        try {
            console.log("Detecting faces on captured frame...");
            const detections = await faceapi.detectAllFaces(canvas, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks();
            console.log("Detections found:", detections.length);

            if (detections.length === 0) {
                setDetectionError("No face detected. Please ensure good lighting and look at the camera.");
                setTimeout(() => setDetectionError(null), 3000);
                return;
            }
            if (detections.length > 1) {
                setDetectionError("Multiple faces detected. Please take a solo selfie.");
                setTimeout(() => setDetectionError(null), 3000);
                return;
            }

            // Proceed to processing
            canvas.toBlob((blob) => {
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    console.log("Navigating to processing with blob URL", url);
                    navigate('/processing', { state: { imageBlobUrl: url } });
                } else {
                    console.error("Failed to create blob from canvas");
                }
            }, 'image/png');
        } catch (err) {
            console.error("Error during capture validation:", err);
            setDetectionError("An error occurred during capture. Please try again.");
            setTimeout(() => setDetectionError(null), 3000);
        }
    };

    if (cameraError) {
        return (
            <div className="container flex-center flex-col text-center p-4">
                <div className="text-error mb-4"><AlertCircle size={48} /></div>
                <h2 className="mb-2">Camera Error</h2>
                <p className="mb-4">{cameraError}</p>
                <button onClick={() => window.location.reload()} className="bg-primary text-white p-3 rounded-pill">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="container relative overflow-hidden bg-black flex-center" style={{ height: '100dvh' }}>
            {/* Camera Feed */}
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)' // Mirror effect
                }}
            />

            {!stream && !cameraError && (
                <div className="absolute inset-0 flex-center bg-black/50 text-white z-10">
                    <p>Initializing Camera...</p>
                </div>
            )}

            {/* Oval Guide Layer */}
            <div className="absolute inset-0 pointer-events-none flex-center">
                <div
                    style={{
                        width: '280px',
                        height: '380px',
                        border: `4px solid ${isFaceDetected ? 'var(--color-success)' : 'rgba(255, 255, 255, 0.6)'}`,
                        borderRadius: '50% 50% 45% 45%',
                        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)', // Dim background
                        transition: 'border-color 0.3s ease'
                    }}
                />
            </div>

            {/* Controls */}
            <div className="absolute bottom-8 w-full flex-center">
                <button
                    onClick={handleCapture}
                    className="bg-primary text-white rounded-full flex-center shadow-lg"
                    style={{
                        width: '80px',
                        height: '80px',
                        border: '4px solid white',
                        opacity: isModelLoaded ? 1 : 0.5,
                        cursor: isModelLoaded ? 'pointer' : 'not-allowed'
                    }}
                    disabled={!isModelLoaded}
                >
                    <Camera size={32} />
                </button>
            </div>

            {/* Loading/Status Indicator */}
            {!isModelLoaded && (
                <div className="absolute top-8 bg-white/90 px-4 py-2 rounded-full text-sm font-bold text-navy shadow-sm">
                    Loading AI Models...
                </div>
            )}

            {detectionError && (
                <div className="absolute top-20 bg-red-100 text-red-800 px-4 py-2 rounded shadow-sm text-sm">
                    {detectionError}
                </div>
            )}
        </div>
    );
};

export default CameraScreen;
