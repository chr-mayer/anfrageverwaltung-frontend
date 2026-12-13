/**
 * In-memory auth state for access token and CSRF token.
 * Access token is not stored in localStorage for security (XSS).
 */

let accessToken = null;
let csrfToken = null;

export function getAccessToken() {
    return accessToken;
}

export function setAccessToken(token) {
    accessToken = token;
}

export function getCsrfToken() {
    return csrfToken;
}

export function setCsrfToken(token) {
    csrfToken = token;
}

export function clearAuth() {
    accessToken = null;
    csrfToken = null;
}
