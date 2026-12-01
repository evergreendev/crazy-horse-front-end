export function setCookie(updatedAt: string) {
    const monthInSeconds = 2678400;
    document.cookie = `hide-banner=${updatedAt}; Max-Age=${monthInSeconds}; Path=/; SameSite=Lax`;
}
