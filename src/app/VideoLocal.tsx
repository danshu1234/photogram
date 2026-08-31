'use client'

import { FC, useEffect, useState, memo, Ref } from "react"
import { ClipLoader } from "react-spinners";
import Download from "./Download";
import JSZip from "jszip";

interface VideoLocalProps{
    localVideoRef: Ref <HTMLVideoElement>,
    miniVideoShow: string,
}

const VideoLocal: FC <VideoLocalProps> = (props) => {


    return (
        <div>
            <video ref={props.localVideoRef} style={{width: 150, height: 100, display: props.miniVideoShow}} autoPlay={true} controls={true}/>
        </div>
    )
}

export default VideoLocal