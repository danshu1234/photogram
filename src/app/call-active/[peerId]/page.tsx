'use client'

import CallEnd from "@/app/CallEnd";
import Timer from "@/app/Timer";
import { useParams } from "next/navigation";
import Peer, { DataConnection } from "peerjs";
import { FC, useEffect, useRef, useState } from "react";

const ActiveCall: FC = () => {
    
    const params = useParams()

    const connection = useRef <DataConnection | null> (null)
    const peer = useRef <Peer | null> (null)
    const remoteAudioRef = useRef <HTMLAudioElement | null> (null)

    const [connState, setConnState] = useState <string> ('')
    const [seconds, setSeconds] = useState <number> (0)
    const [peerId, setPeerId] = useState <string> ('')

    useEffect(() => {

        const peerInstance = new Peer({
            host: 'localhost',
            port: 3001,
            path: '/peerjs',
            config: {
              iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
              ]
            }
        });

        peer.current = peerInstance

        peerInstance.on('open', async(id) => {
            const email = localStorage.getItem('photogram-enter')
            const peerId = id
            await fetch('http://localhost:4000/users-controller/add/peer', {
                method: "PATCH",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ peerId }),
                credentials: 'include',
            })
        })

        peerInstance.on('open', async(id) => {
            setPeerId(id);    
        });

        peerInstance.on('connection', (connection) => {
            connection.on('data', (data: any) => {
                if (data.type === 'callEnd') {
                    window.close()
                }
            })
        })

        const initCall = async () => {
            const resultPeerId = params.peerId as string
            const localStream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const call = peerInstance.call(resultPeerId, localStream)
            if (call) {
                call.peerConnection.oniceconnectionstatechange = () => {
                    const state = call.peerConnection.iceConnectionState
                    if (state === 'disconnected') {
                        setConnState('Соединение...')
                    } else if (state === 'connected') {
                        setConnState('Соединение установлено')
                    } else if (state === 'failed') {
                        window.close()
                    }
                }
                call.on('stream', (remoteAudio) => {
                    if (remoteAudioRef.current) {
                        remoteAudioRef.current.srcObject = remoteAudio
                    }
                })
            }
        }   
        initCall()

        window.addEventListener('beforeunload', () => {
            if (connection.current) {
                connection.current.send({type: 'callEnd'})
            }
        })

    }, [])

    useEffect(() => {
        if (peerId !== '') {
            if (peer.current) {
                if (typeof params.peerId === 'string') {
                    const connectionActive = peer.current.connect(params.peerId)
                    if (connectionActive) {
                        connection.current = connectionActive
                        connectionActive.on('open', () => {
                            connectionActive.send({type: 'peerId', peerId: peerId})
                        })
                    }
                }
            }
        }
    }, [peerId])

    return (
        <div>
            <audio ref={remoteAudioRef} autoPlay={true}/>
            <div>
                <Timer seconds={seconds} setSeconds={setSeconds}/>
                <h2>Активный звонок</h2>
                {(typeof params.peerId === 'string') ? <CallEnd peer={peer} friendPeer={params.peerId}/> : null}
                <p>{connState}</p>
            </div>
        </div>
    )
}

export default ActiveCall