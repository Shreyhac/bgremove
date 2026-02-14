import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, RotateCcw } from 'lucide-react';

const PreviewScreen: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { originalBlobUrl, processedBlobUrl } = location.state || {};

    if (!originalBlobUrl || !processedBlobUrl) {
        // Redirect to camera if no data
        React.useEffect(() => { navigate('/camera'); }, [navigate]);
        return null;
    }

    const handleLooksGood = () => {
        navigate('/result', { state: { processedBlobUrl } });
    };

    const handleRetake = () => {
        navigate('/camera');
    };

    return (
        <div className="container flex-center flex-col p-4" style={{ gap: '2rem' }}>
            <h2 className="text-navy text-2xl">Review Selfie</h2>

            <div className="w-full flex flex-col gap-4">
                {/* Original */}
                <div className="flex flex-col items-center">
                    <span className="text-sm text-gray-500 mb-1">Original</span>
                    <img
                        src={originalBlobUrl}
                        alt="Original"
                        className="card w-64 h-64 object-cover"
                        style={{ transform: 'scaleX(-1)' }} // Mirror if it was front camera
                    />
                </div>

                {/* Processed - Removed BG */}
                <div className="flex flex-col items-center">
                    <span className="text-sm text-gray-500 mb-1">Background Removed</span>
                    <img
                        src={processedBlobUrl}
                        alt="Processed"
                        className="card w-64 h-64 object-contain bg-white"
                        style={{ transform: 'scaleX(-1)' }}
                    />
                </div>
            </div>

            <div className="flex gap-4 w-full justify-center mt-4">
                <button
                    onClick={handleRetake}
                    className="flex-center gap-2 border border-gray-300 rounded-pill px-6 py-3 text-navy font-semibold hover:bg-gray-50"
                >
                    <RotateCcw size={20} />
                    Retake
                </button>

                <button
                    onClick={handleLooksGood}
                    className="flex-center gap-2 bg-primary text-white rounded-pill px-6 py-3 font-semibold shadow-lg hover:brightness-110"
                >
                    <Check size={20} />
                    Looks Good
                </button>
            </div>
        </div>
    );
};

export default PreviewScreen;
