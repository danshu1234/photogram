import { FC, RefObject, useEffect } from "react";
const { v4: uuidv4 } = require('uuid');
import styles from './ExitBtn.module.css'
import Peer, { MediaConnection } from "peerjs";

interface CallControlProps{
    call: MediaConnection;
    setConnState: Function;
}

const CallControl: FC <CallControlProps> = (props) => {

    useEffect(() => {
        props.call.peerConnection.oniceconnectionstatechange = () => {
            const state = props.call.peerConnection.iceConnectionState
            if (state === 'disconnected') {
                props.setConnState('Соединение...')
            } else if (state === 'connected') {
                props.setConnState('Соединение установлено')
            } else if (state === 'failed') {
                window.close()
            }
        }
    }, [])

    return (
        <div>
            
        </div>
    )
}

export default CallControl