const STORAGE_KEY = 'placement_readiness_history';

export const saveAnalysis = (analysisData) => {
    try {
        const existing = getHistory();
        const updated = [analysisData, ...existing];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return true;
    } catch (error) {
        console.error("Failed to save analysis", error);
        return false;
    }
};

export const updateAnalysis = (updatedAnalysis) => {
    try {
        const existing = getHistory();
        const index = existing.findIndex(item => item.id === updatedAnalysis.id);
        if (index !== -1) {
            existing[index] = updatedAnalysis;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
            return true;
        }
        return false;
    } catch (error) {
        console.error("Failed to update analysis", error);
        return false;
    }
};

export const getHistory = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) return [];

        // Filter out corrupted entries that don't have essential fields
        return parsed.filter(item => item && item.id && item.extractedSkills);
    } catch (error) {
        console.error("Failed to fetch history", error);
        return [];
    }
};

export const getAnalysisById = (id) => {
    const history = getHistory();
    return history.find(item => item.id === id);
};
