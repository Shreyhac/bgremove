const REMOVE_BG_API_KEY = 'jepdUcWb1ANPP1kEcyMXbK7p';
const REMOVE_BG_API_URL = 'https://api.remove.bg/v1.0/removebg';

export const removeBackground = async (imageBlob: Blob): Promise<Blob> => {
    const formData = new FormData();
    formData.append('image_file', imageBlob);
    formData.append('size', 'auto');

    try {
        const response = await fetch(REMOVE_BG_API_URL, {
            method: 'POST',
            headers: {
                'X-Api-Key': REMOVE_BG_API_KEY,
            },
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Remove.bg API Error:', response.status, errorData);
            throw new Error(errorData.errors?.[0]?.title || 'Failed to remove background');
        }

        return await response.blob();
    } catch (error) {
        console.error('Background removal error:', error);
        throw error;
    }
};
