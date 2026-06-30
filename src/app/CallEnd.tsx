import { FC, RefObject } from "react";
const { v4: uuidv4 } = require('uuid');
import styles from './ExitBtn.module.css'
import Peer from "peerjs";

interface CallEndProps{
    peer: RefObject<Peer | null>;
    friendPeer: string;
    callMess?: Function;
}

const CallEnd: FC<CallEndProps> = (props) => {
    return (
        <div>
            <button onClick={() => {
                if (props.peer.current) {
                    const connectionActive = props.peer.current.connect(props.friendPeer)
                    if (connectionActive) {
                        connectionActive.on('open', () => {
                            connectionActive.send({type: 'callEnd'})
                            if (props.callMess) {
                                props.callMess()
                            }
                            window.close()
                        })
                    }
                }
            }}>Завершить вызов</button>
        </div>
    )
}

export default CallEnd