import dynamic from "next/dynamic";
import {ForwardedRef, forwardRef, Suspense} from "react";

// Lightweight & common blocks (Statically imported for instant rendering)
import MenuButton from "@/app/components/BlockRenderer/blocks/MenuButton";
import MenuWithSubMenu from "@/app/components/BlockRenderer/blocks/MenuWithSubMenu";
import PhotoMenuBlock from "@/app/components/BlockRenderer/blocks/PhotoMenuBlock";
import Columns from "@/app/components/BlockRenderer/blocks/Columns";
import MediaBlock from "@/app/components/BlockRenderer/blocks/MediaBlock";
import TextBlock from "@/app/components/BlockRenderer/blocks/TextBlock";
import BreakerBlock from "@/app/components/BlockRenderer/blocks/BreakerBlock";
import HeaderBlock from "@/app/components/BlockRenderer/blocks/HeaderBlock";
import CompareSliderBlock from "@/app/components/BlockRenderer/blocks/CompareSliderBlock";
import CollectionCardsBlock from "@/app/components/BlockRenderer/blocks/CollectionCardsBlock";
import SingleCollectionBlock from "@/app/components/BlockRenderer/blocks/SingleCollectionBlock";
import SpacerBlock from "@/app/components/BlockRenderer/blocks/SpacerBlock";
import {GalleryBlock} from "@/app/components/BlockRenderer/blocks/GalleryBlock";
import TimeLine from "@/app/components/BlockRenderer/blocks/TimeLine";
import ImageCard from "@/app/components/BlockRenderer/blocks/ImageCard";
import HoursBlock from "./blocks/HoursBlock";
import AdmissionBlock from "@/app/components/BlockRenderer/blocks/AdmissionBlock";
import CollectionList from "@/app/components/BlockRenderer/blocks/CollectionList";
import WebcamBlock from "@/app/components/BlockRenderer/blocks/WebcamBlock";
import IFrameBlock from "@/app/components/BlockRenderer/blocks/IFrameBlock";
import BookNowButton from "@/app/components/BlockRenderer/blocks/BookNowButton";

// Heavy calendar & form blocks (SSR-enabled dynamic imports)
const FormBlock = dynamic(() => import("@/app/components/BlockRenderer/blocks/FormBlock"));
const EmploymentBlock = dynamic(() => import("@/app/components/BlockRenderer/blocks/EmploymentBlock"));
const CalendarBlock = dynamic(() =>
    import("@/app/components/BlockRenderer/blocks/CalendarBlock").then((mod) => mod.CalendarBlock)
);

const BlockRenderer = forwardRef(function BlockRenderer(
    {blocks, tabIndex}: { blocks: any; tabIndex?: number },
    ref: ForwardedRef<any>
) {
    return (
        <>
            {blocks.map((block: any, index: number) => {
                const typedBlock = block as { blockType: string; id: string; grayBackground?: boolean };

                switch (typedBlock.blockType) {
                    case "MenuButton":
                        return <MenuButton key={typedBlock.id} tabIndex={tabIndex} block={block}/>;
                    case "MenuWithSubMenu":
                        return <MenuWithSubMenu key={typedBlock.id} tabIndex={tabIndex} block={block}/>;
                    case "photoMenu":
                        return <PhotoMenuBlock key={typedBlock.id} tabIndex={tabIndex} block={block}/>;
                    case "SimpleMenu":
                        return (
                            <div key={typedBlock.id} className="bg-red-100 text-red-800 text-center w-96 mx-auto p-8">
                                Unknown
                            </div>
                        );
                    case "Breaker":
                        return <BreakerBlock key={typedBlock.id} block={block}/>;
                    case "collectionCards":
                        return <CollectionCardsBlock key={typedBlock.id} block={block}/>;
                    case "MediaBlock":
                        return <MediaBlock key={typedBlock.id} block={block}/>;
                    case "TextBlock":
                        return <TextBlock key={typedBlock.id} block={block}/>;
                    case "column":
                        return (
                            <Columns
                                key={typedBlock.id}
                                block={block}
                                altMobileBackground={
                                    typedBlock.grayBackground
                                        ? ""
                                        : index % 2 === 0
                                            ? "bg-pale-1 md:bg-transparent"
                                            : "bg-pale-2 md:bg-transparent"
                                }
                            />
                        );
                    case "HeaderBlock":
                        return <HeaderBlock key={typedBlock.id} block={block}/>;
                    case "CompareSliderBlock":
                        return <CompareSliderBlock key={typedBlock.id} block={block}/>;
                    case "FormBlock":
                        return <FormBlock key={typedBlock.id} block={block}/>;
                    case "EmploymentBlock":
                        return <EmploymentBlock key={typedBlock.id} block={block}/>;
                    case "singleCollectionBlock":
                        return <SingleCollectionBlock key={typedBlock.id} block={block}/>;
                    case "SpacerBlock":
                        return <SpacerBlock key={typedBlock.id} block={block}/>;
                    case "gallery":
                        return <GalleryBlock key={typedBlock.id} block={block}/>;
                    case "timeline":
                        return <TimeLine key={typedBlock.id} block={block}/>;
                    case "ImageCard":
                        return <ImageCard key={typedBlock.id} block={block}/>;
                    case "CalendarBlock":
                        return (
                            <Suspense key={typedBlock.id} fallback={<div className="min-h-96"/>}>
                                <CalendarBlock block={block}/>
                            </Suspense>
                        );
                    case "HoursBlock":
                        return <HoursBlock key={typedBlock.id} block={block}/>;
                    case "AdmissionBlock":
                        return <AdmissionBlock key={typedBlock.id} block={block}/>;
                    case "collectionList":
                        return (
                            <Suspense key={typedBlock.id} fallback={<div className="min-h-96"/>}>
                                <CollectionList block={block}/>
                            </Suspense>
                        );
                    case "WebcamBlock":
                        return <WebcamBlock key={typedBlock.id}/>;
                    case "BookNowButton":
                        return <BookNowButton key={typedBlock.id}/>;
                    case "IFrame":
                        return <IFrameBlock key={typedBlock.id} block={block}/>;
                    default:
                        return (
                            <div key={typedBlock.id} className="bg-red-100 text-red-800 text-center w-96 mx-auto p-8">
                                Unknown Block Type
                            </div>
                        );
                }
            })}
        </>
    );
});

export default BlockRenderer;
