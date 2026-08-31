'use client'

import { FC, useEffect, useState, memo, Ref } from "react"
import { ClipLoader } from "react-spinners";
import Download from "./Download";
import JSZip from "jszip";

interface VideoFriendProps{
    remoteVideoRef: Ref <HTMLVideoElement>,
    videoShow: string,
}

const VideoFriend: FC <VideoFriendProps> = (props) => {


    return (
        <div>
            <video ref={props.remoteVideoRef} style={{width: 300, height: 250, display: props.videoShow}} autoPlay={true} controls={true}/>
        </div>
    )
}

export default VideoFriend