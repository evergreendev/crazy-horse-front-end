import getGlobalData from "./getGlobalData";
import type {Meta} from "@/app/types/types";

async function getMeta(bypassCache?: boolean): Promise<Meta> {
    const [siteOptions, hours, footer, nav, banner] = await Promise.all(
        [
            getGlobalData("site-options", bypassCache),
            getGlobalData("hours", bypassCache),
            getGlobalData("footer", bypassCache),
            getGlobalData("navigation", bypassCache),
            getGlobalData("banner", bypassCache),
        ]
    );
    return {siteOptions, hours, footer, nav, banner};
}

export default getMeta;
