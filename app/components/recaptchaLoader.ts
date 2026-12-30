export interface ReCaptchaV3 {
    ready: (callback: () => void) => void;
    execute: (siteKey: string, options: {action?: string}) => Promise<string>;
}

let loading: Promise<ReCaptchaV3> | undefined;

export function loadReCaptchaV3(siteKey: string): Promise<ReCaptchaV3> {
    // Keep the runtime across form unmounts and navigation. Concurrent mounts
    // share this promise; no individual form owns Google's global state.
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.id = "form-recaptcha-v3";
        script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
        script.async = true;
        script.onload = () => {
            const api = (window as Window & {grecaptcha?: ReCaptchaV3}).grecaptcha;
            if (!api?.ready) {
                reject(new Error("reCAPTCHA unavailable"));
                return;
            }
            api.ready(() => resolve(api));
        };
        script.onerror = () => reject(new Error("reCAPTCHA failed to load"));
        document.head.appendChild(script);
    });
    return loading;
}
