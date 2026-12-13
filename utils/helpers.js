export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export function getBaseUrl() {
    return import.meta.env.VITE_API_BASE_URL;
}
export function devFeaturesAreEnabled() {
    return import.meta.env.VITE_DEV_FEATURES == "true";
}
export function testFeaturesAreEnabled() {
    return import.meta.env.VITE_TEST_FEATURES == "true";
}
const baseURL = getBaseUrl();
const prodDomString =import.meta.env.VITE_PROD_DOM_STRING;

export function usesTestDB() {
    return !(getBaseUrl().includes(prodDomString) || getBaseUrl().includes("backend/api"))
}

export function utcToLocalString(utcString) {
    // Convert DB string to ISO UTC
    const date = new Date(utcString.replace(" ", "T") + "Z");

    // Helper to pad numbers (e.g., 7 → "07")
    const pad = (n) => n.toString().padStart(2, "0");

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hour = pad(date.getHours());
    const minute = pad(date.getMinutes());
    const second = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

export const getBgColorOfAngebotsstatus = (e) => {
    let bgColor = "";
    switch (e) {
        case "1":
            bgColor = "#fcfcfc";
            break;
        case "2":
            bgColor = "#ffff99";
            break;
        case "3":
            bgColor = "#92D050";
            break;
        case "4":
            bgColor = "#FF8383";
            break;
        case "5":
            bgColor = "#FFC000";
            break;
        default:
            bgColor = "";
    }
    return bgColor;
}

export const getCellStyleOfAngebotsstatus = (id_angebotsstatus) => {
    let cellStyle = "";
    switch (id_angebotsstatus) {
        case "1":
            cellStyle = " border-[#efefef]";
            break;
        case "2":
            cellStyle = "bg-[#ffff99] text-black border-[#a2a200]";
            break;
        case "3":
            cellStyle = "bg-[#92D050] text-black border-[#3b7200]";
            break;
        case "4":
            cellStyle = "bg-[#FF8383] text-black border-[#8d0000]";
            break;
        case "5":
            cellStyle = "bg-[#FFC000] text-black border-[#987800]";
            break;
        default:
        // code block
    }
    return cellStyle;
}
