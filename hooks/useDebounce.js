import {useEffect, useState} from "react";

export default function useDebounce(value, delay=500, minimumNumberOfCharacters= 3) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (value.trim().length >= minimumNumberOfCharacters || value.trim().length === 0) {
                setDebouncedValue(value)
            };
        }, delay);
        return () => {
            clearTimeout(timeout);
        };
    }, [value, delay]);
    return debouncedValue;
}






























