
'use client'

import { FC, RefObject, useState } from "react";
import styles from './ChatBtn.module.css';
import Peer, { DataConnection, MediaConnection } from "peerjs";

interface CameraProps{
    call: MediaConnection | null;
    peer: RefObject<Peer | null>;
    friendPeer: string;
    setMiniVideoShow: Function;
}

const Camera: FC <CameraProps> = (props) => {
    
    const [connection, setConnection] = useState <DataConnection | null> (null)
    const [isTurnOnCamera, setIsTurnOnCamera] = useState <boolean> (false)

    return (
        <div>
           {isTurnOnCamera === false ? <img src='/images/free-icon-video-camera-11824154.png' width={50} height={50} onClick={async() => {
                if (props.peer.current) {
                    const connectionActive = props.peer.current.connect(props.friendPeer)
                    if (connectionActive) {
                        setConnection(connectionActive)
                        connectionActive.on('open', () => {
                            connectionActive.send({type: 'cameraTurnOn'})
                        })
                    }
                }
                setIsTurnOnCamera(true)
                props.setMiniVideoShow('block')
           }}/> : <img src='/images/free-icon-camera-off-12920806.png' width={50} height={50} onClick={() => {
            connection?.send({type: 'cameraTurnOff'})
            setIsTurnOnCamera(false)
            props.setMiniVideoShow('none')
           }}/>} 
        </div>
    );
}

export default Camera;
