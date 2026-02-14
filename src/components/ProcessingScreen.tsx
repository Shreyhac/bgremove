import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { removeBackground } from '../utils/backgroundRemoval';

const ProcessingScreen: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const processImage = async () => {
            const imageBlobUrl = location.state?.imageBlobUrl;

            if (!imageBlobUrl) {
                navigate('/camera'); // Redirect if no image
                return;
            }

            try {
                // Convert blob URL back to Blob
                const response = await fetch(imageBlobUrl);
                const originalBlob = await response.blob();

                // Call API
                const processedBlob = await removeBackground(originalBlob);

                // Create URL for processed image
                const processedBlobUrl = URL.createObjectURL(processedBlob);

                // Navigate to preview
                navigate('/preview', {
                    state: {
                        originalBlobUrl: imageBlobUrl,
                        processedBlobUrl: processedBlobUrl
                    }
                });

            } catch (err: any) {
                console.error("Processing failed", err);
                setError(err.message || "Failed to process image. Please try again.");
            }
        };

        processImage();
    }, [location.state, navigate]);

    if (error) {
        return (
            <div className="container flex-center flex-col p-6 text-center">
                <div className="text-error mb-4" style={{ fontSize: '3rem' }}>!</div>
                <h2 className="text-navy mb-4">Processing Failed</h2>
                <p className="mb-8">{error}</p>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/camera')}
                        className="bg-primary text-white rounded-pill px-8 py-3 font-semibold"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container flex-center flex-col">
            <div className="animate-spin text-primary mb-6">
                <Loader2 size={64} />
            </div>
            <h2 className="text-navy text-xl font-bold">Processing your selfie...</h2>
            <p className="text-gray-500 mt-2">Hang tight, this serves magic!</p>
        </div>
    );
};

export default ProcessingScreen;
