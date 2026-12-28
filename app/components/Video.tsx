"use client";

import React, {useEffect, useRef, useState} from "react";
import {Media} from "@/app/types/payloadTypes";
import Image from "next/image";

const Video = ({src, mobileSrc, thumbnail}: { src: string, mobileSrc?: string | null, thumbnail?: Media | null }) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const [loadedThumbnail, setLoadedThumbnail] = useState<string | null>(null);
    const [videoSrc, setVideoSrc] = useState<string>();
    const [readySrc, setReadySrc] = useState<string>();
    const thumbnailUrl = thumbnail?.url || "";

    useEffect(() => {
        // Cached images may have completed before hydration attached onLoad.
        if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) {
            setLoadedThumbnail(thumbnailUrl);
        }
    }, [thumbnailUrl]);

    useEffect(() => {
        setVideoSrc(undefined);
        setReadySrc(undefined);
        if (thumbnailUrl && loadedThumbnail !== thumbnailUrl) return;

        const viewport = window.matchMedia("(min-width: 768px)");
        const selectSource = () => {
            setReadySrc(undefined);
            setVideoSrc(viewport.matches ? src : mobileSrc || src);
        };
        // Two animation frames allow the loaded LCP image to paint first.
        let secondFrame = 0;
        const firstFrame = requestAnimationFrame(() => {
            secondFrame = requestAnimationFrame(() => {
                selectSource();
                viewport.addEventListener("change", selectSource);
            });
        });
        return () => {
            cancelAnimationFrame(firstFrame);
            cancelAnimationFrame(secondFrame);
            viewport.removeEventListener("change", selectSource);
        };
    }, [src, mobileSrc, thumbnailUrl, loadedThumbnail]);

    return <div className="aspect-video relative bg-slate-300">
        <video key={videoSrc || "pending"} src={videoSrc} preload="none"
               className="z-20 relative aspect-video w-full" autoPlay muted loop playsInline
               onPlaying={() => setReadySrc(videoSrc)}/>
        {thumbnail ? <Image ref={imageRef}
            className={`z-30 absolute inset-0 w-full h-full aspect-video object-fill ${videoSrc && readySrc === videoSrc ? "invisible" : ""}`}
            priority loading="eager" fetchPriority="high" sizes="100vw"
            src={thumbnailUrl} width={thumbnail.width || 0} height={thumbnail.height || 0}
            alt={thumbnail.alt || ""} onLoad={() => setLoadedThumbnail(thumbnailUrl)}/> : null}
    </div>
}

export default Video;
