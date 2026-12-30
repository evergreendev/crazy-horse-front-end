"use client"
import {useEffect, useMemo, useState} from "react";
import {GoogleReCaptchaContext} from "react-google-recaptcha-v3";
import {loadReCaptchaV3, ReCaptchaV3} from "./recaptchaLoader";

export default function ReCaptchaProviderWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    const version = process.env.NEXT_PUBLIC_RECAPTCHA_VERSION;
    const [api, setApi] = useState<ReCaptchaV3>();

    useEffect(() => {
        if (version !== "v3" || !siteKey) return;
        let mounted = true;
        loadReCaptchaV3(siteKey).then(value => {
            if (mounted) setApi(value);
        }).catch(() => {
            // An unavailable executor prevents submission in FormBlock.
            if (mounted) setApi(undefined);
        });
        return () => { mounted = false; };
    }, [siteKey, version]);

    const value = useMemo(() => ({
        executeRecaptcha: api && siteKey
            ? (action?: string) => api.execute(siteKey, {action})
            : undefined,
    }), [api, siteKey]);

    // Local contexts share one runtime; unmounting a form cannot tear it down.
    return <GoogleReCaptchaContext.Provider value={value}>{children}</GoogleReCaptchaContext.Provider>;
}
