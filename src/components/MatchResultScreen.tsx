import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2, AlertTriangle } from 'lucide-react';
import { compareFaces, getPlaceholderImage, type MatchResult } from '../utils/faceMatching';
import { saveSession } from '../utils/analyticsStore';

const MatchResultScreen: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { processedBlobUrl } = location.state || {};
    const [result, setResult] = useState<MatchResult | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!processedBlobUrl) {
            navigate('/camera');
            return;
        }

        const runMatching = async () => {
            try {
                const response = await fetch(processedBlobUrl);
                const blob = await response.blob();

                const matchResult = await compareFaces(blob);
                setResult(matchResult);

                // Log to analytics
                saveSession({
                    matchPercentage: matchResult.percentage,
                    matchBucket: matchResult.bucket,
                    mismatchReason: matchResult.error
                });

            } catch (error) {
                console.error("Matching failed", error);
                setResult({ percentage: 0, bucket: 'none', error: 'Matching failed. Please try again.' });
            } finally {
                setLoading(false);
            }
        };

        runMatching();
    }, [processedBlobUrl, navigate]);

    if (loading) {
        return (
            <div className="container flex-center flex-col">
                <Loader2 className="animate-spin text-primary mb-4" size={48} />
                <h2 className="text-navy">Verifying Identity...</h2>
            </div>
        );
    }

    if (!result) return null;

    const { percentage, bucket, error } = result;

    // Visuals based on bucket
    let statusColor = 'var(--color-navy)';
    let statusText = '';

    switch (bucket) {
        case 'exact':
            statusColor = 'var(--color-primary)';
            statusText = 'Exact Match';
            break;
        case 'strong':
            statusColor = 'var(--color-success)';
            statusText = 'Strong Match';
            break;
        case 'weak':
            statusColor = 'var(--color-warning)';
            statusText = 'Weak Match';
            break;
        case 'none':
            statusColor = 'var(--color-error)';
            statusText = 'No Match';
            break;
    }

    return (
        <div className="container flex-col p-6 items-center overflow-y-auto">
            <h2 className="text-navy text-2xl mb-6 mt-4">Verification Result</h2>

            {/* Score */}
            <div className="flex flex-col items-center mb-8">
                <div className="text-[5rem] font-bold leading-none" style={{ color: statusColor }}>
                    {percentage}%
                </div>
                <div
                    className="px-4 py-1 rounded-full text-white font-bold text-sm mt-2 uppercase tracking-wide"
                    style={{ backgroundColor: statusColor }}
                >
                    {statusText}
                </div>
            </div>

            {/* Comparisons */}
            <div className="flex gap-4 mb-8 w-full justify-center">
                <div className="flex flex-col items-center">
                    <span className="text-xs text-gray-500 mb-1">Reference</span>
                    <img src={getPlaceholderImage()} className="w-24 h-24 rounded-full object-cover border-2 border-gray-200" alt="Reference" />
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-xs text-gray-500 mb-1">You</span>
                    <img
                        src={processedBlobUrl}
                        className="w-24 h-24 rounded-full object-contain bg-gray-50 border-2 border-gray-200"
                        style={{ transform: 'scaleX(-1)' }}
                        alt="You"
                    />
                </div>
            </div>

            {/* Mismatch Reason Card */}
            {percentage < 50 && (
                <div className="card w-full mb-8 bg-red-50 border-red-100 flex items-start gap-3">
                    <AlertTriangle className="text-error shrink-0" />
                    <div>
                        <h4 className="text-error text-sm font-bold">Verification Failed</h4>
                        <p className="text-sm text-gray-600 mt-1">
                            {error || "Face features do not match the reference image sufficiently."}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                            Tip: Ensure good lighting and look straight at the camera.
                        </p>
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col w-full gap-3 mt-auto mb-4">
                <button
                    onClick={() => navigate('/camera')}
                    className="w-full border border-gray-300 rounded-pill py-3 font-semibold text-navy hover:bg-gray-50"
                >
                    Try Again
                </button>

                <button
                    onClick={() => navigate('/')}
                    className="w-full bg-primary text-white rounded-pill py-3 font-semibold shadow-md hover:brightness-110"
                >
                    Done
                </button>
            </div>

        </div>
    );
};

export default MatchResultScreen;
