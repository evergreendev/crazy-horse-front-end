import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from "next/image";
import React from "react";
import {Media} from "@/app/types/payloadTypes";

const SlickSlider = ({sliderSettings, images}:{sliderSettings:any, images: Media[]}) => {
    return <Slider  {...sliderSettings}>
        {
            images.map(img => {
                return <Image
                    quality={65}
                    style={{objectPosition: `${img.focalX}% ${img.focalY}%`}} src={img.url || ""}
                    alt={img.alt || ""} width={img.width || 0}
                    height={img.height || 0} key={img.url}/>
            })
        }
    </Slider>
}

export default SlickSlider;