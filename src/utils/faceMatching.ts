import * as faceapi from 'face-api.js';

// Placeholder reference image (e.g., a stock photo or a fixed ID card image)
// Using a stable URL. In production this would come from a database.
// Local reference image to avoid CORS/Network issues
const REFERENCE_IMAGE_URL = '/reference.jpg';

export interface MatchResult {
    percentage: number;
    bucket: 'none' | 'weak' | 'strong' | 'exact';
    error?: string;
}

const timeout = (ms: number) => new Promise((_, reject) => setTimeout(() => reject(new Error('Comparison timed out')), ms));

export const compareFaces = async (
    selfieBlob: Blob
): Promise<MatchResult> => {
    try {
        console.log("Starting face comparison...");

        // Race between matching and 10s timeout
        const result = await Promise.race([
            performMatching(selfieBlob),
            timeout(10000)
        ]) as MatchResult;

        return result;

    } catch (error: any) {
        console.error("Face comparison error:", error);
        return { percentage: 0, bucket: 'none', error: error.message || 'Verification failed. Please try again.' };
    }
};

const performMatching = async (selfieBlob: Blob): Promise<MatchResult> => {
    // Convert Blob to HTMLImageElement for face-api
    const selfieImg = await faceapi.bufferToImage(selfieBlob);

    // Load Reference Image
    console.log("Loading reference image:", REFERENCE_IMAGE_URL);
    const referenceImg = await faceapi.fetchImage(REFERENCE_IMAGE_URL);

    // Detect faces
    console.log("Detecting faces...");
    const options = new faceapi.TinyFaceDetectorOptions();

    const [selfieDetection, referenceDetection] = await Promise.all([
        faceapi.detectSingleFace(selfieImg, options).withFaceLandmarks().withFaceDescriptor(),
        faceapi.detectSingleFace(referenceImg, options).withFaceLandmarks().withFaceDescriptor()
    ]);

    if (!selfieDetection) {
        console.warn("No face found in selfie");
        return { percentage: 0, bucket: 'none', error: 'No face detected in selfie' };
    }

    if (!referenceDetection) {
        console.error("No face found in reference image");
        return { percentage: 0, bucket: 'none', error: 'System Error: Reference face not detected' };
    }

    // Euclidean distance
    const distance = faceapi.euclideanDistance(selfieDetection.descriptor, referenceDetection.descriptor);
    console.log("Euclidean distance:", distance);

    // Convert to similarity for display (approximate inverse of distance)
    // Distance usually 0.0 to 1.0+. 0.6 is threshold.
    // Let's map 0.6 distance to ~50% match. 0.0 distance to 100%.
    // Simple linear map: 1 - distance (clamped 0 to 1)?
    // Or prompt formula: Cosine Similarity.
    // Let's stick to the requested Cosine Similarity logic to be compliant.

    const descriptor1 = selfieDetection.descriptor;
    const descriptor2 = referenceDetection.descriptor;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < descriptor1.length; i++) {
        dotProduct += descriptor1[i] * descriptor2[i];
        normA += descriptor1[i] * descriptor1[i];
        normB += descriptor2[i] * descriptor2[i];
    }
    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    console.log("Cosine similarity:", similarity);

    // ((similarity + 1) / 2) * 100
    const percentage = Math.round(((similarity + 1) / 2) * 100);

    let bucket: MatchResult['bucket'] = 'none';
    if (percentage >= 99) bucket = 'exact';
    else if (percentage >= 70) bucket = 'strong';
    else if (percentage >= 50) bucket = 'weak';

    return { percentage, bucket };
};

export const getPlaceholderImage = () => REFERENCE_IMAGE_URL;
