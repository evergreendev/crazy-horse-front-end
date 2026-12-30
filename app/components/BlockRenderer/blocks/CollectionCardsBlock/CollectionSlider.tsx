import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {MuseumCollection, Page} from "@/app/types/payloadTypes";
import {getImage, getSlugFromCollection} from "@/app/components/BlockRenderer/blocks/blockHelpers";
import Link from "next/link";
import Image from "next/image";

const CollectionSlider = ({collectionsToPull, sliderSettings, collectionItems}:{collectionsToPull:string, sliderSettings:any, collectionItems: any[]}) => {
    return <Slider {...sliderSettings}>{
        collectionItems.map((collectionItem: (Page | MuseumCollection)) => {/*todo add event*/
            const image = getImage(collectionItem);
            return <Link href={getSlugFromCollection(collectionItem, collectionsToPull || "")}
                         className="w-full h-full relative" key={collectionItem.id}>
                <p className="bg-pale-1 text-black text-xl p-4 absolute bottom-0 left-0 right-0 text-center italic bg-opacity-90">{collectionItem.title}</p>
                {
                    image ? <Image style={{objectPosition: `${image.focalX}% ${image.focalY}%`}} className="aspect-[3/4] object-cover" src={image.url || ""}
                                   alt={image.alt || ""} width={image.width || 0}
                                   height={image.height || 0}/> :
                        <div className="aspect-[3/4] object-cover object-center bg-pale-2"/>
                }
            </Link>
        })
    }</Slider>
}

export default CollectionSlider;