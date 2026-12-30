"use client"
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faXmark} from "@awesome.me/kit-2a2dc088e2/icons/classic/regular";
import React, {useState, useLayoutEffect} from "react";
import {setCookie} from "@/app/components/AnnouncementCloseButton/setCookie";

const AnnouncementCloseButton = ({updatedAt, className, children}: {
    updatedAt: string;
    className: string;
    children: React.ReactNode;
}) => {
    const [dismissed, setDismissed] = useState(false);

    useLayoutEffect(() => {
        setDismissed(document.cookie.split("; ").some(cookie => cookie === `hide-banner=${updatedAt}`));
    }, [updatedAt]);
    if (dismissed) return null;


    return <div className={className}>
        {children}
        <button className="absolute right-2 top-2" type="button" aria-label="Dismiss announcement" onClick={() => {
            setCookie(updatedAt);
            setDismissed(true);
        }}>
            <FontAwesomeIcon className="size-5 ml-2" icon={faXmark}/>
        </button>
    </div>
}

export default AnnouncementCloseButton;
