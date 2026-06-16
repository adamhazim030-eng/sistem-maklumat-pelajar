// Fungsi untuk memastikan input e-mel adalah sah dan tidak kosong
export function sahkanEmel(emel) {
    if (!emel) {
        return "E-mel tidak boleh dibiarkan kosong";
    }
    const formatEmel = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formatEmel.test(emel)) {
        return "Format e-mel tidak sah";
    }
    return true; // E-mel sah
}