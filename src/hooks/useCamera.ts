import { useState, useRef, useCallback } from 'react';

interface UseCameraReturn {
    stream: MediaStream | null;
    error: string | null;
    startCamera: () => Promise<void>;
    stopCamera: () => void;
    permissionDenied: boolean;
}

const useCamera = (): UseCameraReturn => {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [permissionDenied, setPermissionDenied] = useState<boolean>(false);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
            setStream(null);
        }
    }, []);

    const startCamera = useCallback(async () => {
        setError(null);
        setPermissionDenied(false);

        // If already streaming, don't restart (or optional: stop then start)
        if (streamRef.current && streamRef.current.active) {
            return;
        }

        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera not supported on this device/browser.');
            }

            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' },
                audio: false,
            });

            streamRef.current = mediaStream;
            setStream(mediaStream);
        } catch (err: any) {
            console.error('Error accessing camera:', err);
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setPermissionDenied(true);
                setError('Camera permission denied. Please allow camera access to continue.');
            } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                setError('No camera found on this device.');
            } else {
                setError('Failed to access camera. Please try again.');
            }
        }
    }, []);

    return { stream, error, startCamera, stopCamera, permissionDenied };
};

export default useCamera;
