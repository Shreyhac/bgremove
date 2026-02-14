export interface AnalyticsEntry {
    id: string;
    timestamp: string;
    matchPercentage: number;
    matchBucket: 'none' | 'weak' | 'strong' | 'exact';
    mismatchReason?: string;
}

const STORAGE_KEY = 'mobikwik_selfie_analytics';

export const saveSession = (entry: Omit<AnalyticsEntry, 'id' | 'timestamp'>) => {
    const newEntry: AnalyticsEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ...entry,
    };

    const existingData = getSessions();
    existingData.unshift(newEntry); // Add to top

    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(existingData));
    } catch (e) {
        console.warn("SessionStorage full or unavailable");
    }
};

export const getSessions = (): AnalyticsEntry[] => {
    try {
        const data = sessionStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

export const clearSessions = () => {
    sessionStorage.removeItem(STORAGE_KEY);
};
