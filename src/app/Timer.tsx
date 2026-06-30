import { FC, RefObject, useEffect } from "react";
const { v4: uuidv4 } = require('uuid');
import styles from './ExitBtn.module.css'
import Peer from "peerjs";

interface TimerProps{
    seconds: number;
    setSeconds: Function;
    callMess?: Function;
}

const Timer: FC <TimerProps> = (props) => {

    useEffect(() => {
        setInterval(() => {
            props.setSeconds((prevSeconds: number) => prevSeconds + 1)
        }, 1000);
    }, [])

    return (
        <div>
            <p>{Math.floor(props.seconds / 3600)}ч. {Math.floor(props.seconds / 60)}мин. {60 - ((Math.ceil(props.seconds / 60) * 60) - props.seconds)}сек.</p>
        </div>
    )
}

export default Timer