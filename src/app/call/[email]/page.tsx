'use client'

import CallEnd from "@/app/CallEnd"
import useGetEmail from "@/app/useGetEmail"
import useGetTrueParamEmail from "@/app/useGetTrueParamEmail"
import { useParams } from "next/navigation"
import Peer, { DataConnection, MediaConnection, type Peer as PeerType } from 'peerjs'
import { FC, useState, useEffect, useRef } from "react"
import Timer from "@/app/Timer"
import sendMess from "@/app/chats/[email]/sendMess"
import getTrueParamEmail from "@/app/getTrueParamEmail"
import CallControl from "@/app/CallControl"
import Camera from "@/app/Camera"
import VideoFriend from "@/app/VideoFriend"
import VideoLocal from "@/app/VideoLocal"
import getCallStatus from "@/app/getCallStatus"

const CallPage: FC = () => {

    const connectionPeer = useRef <DataConnection | null> (null)

    const actSeconds = useRef <number> (0)
    const actTrueEmail = useRef <string> ('')

    const { trueEmail } = useGetEmail()
    const { trueParamEmail } = useGetTrueParamEmail()

    const params = useParams()

    const [miniVideoShow, setMiniVideoShow] = useState <string> ('none')
    const [videoShow, setVideoShow] = useState <string> ('none')
    const [call, setCall] = useState <MediaConnection | null> (null)
    const [connState, setConnState] = useState <string> ('')
    const [disconnect, setDisconnect] = useState <boolean> (false)
    const [seconds, setSeconds] = useState <number> (0)
    const [peerId, setPeerId] = useState <string> ('')
    const [friendPeer, setFriendPeer] = useState <string> ('')
    const [callStatus, setCallStatus] = useState <string> ('')
    const localVideoRef = useRef <HTMLVideoElement | null> (null)
    const peer = useRef <Peer | null> (null)
    const remoteVideoRef = useRef <HTMLVideoElement | null> (null)
    const remoteAudioRef = useRef <HTMLAudioElement | null> (null)

    let mainShow;
    let showCallControl;

    if (call) {
        showCallControl = <CallControl call={call} setConnState={setConnState}/>
    }

    const callMess = async () => {
        if (typeof params.email === 'string') {
            const trueParamEmail = getTrueParamEmail(params.email)
            const resultTimeCall = `${Math.floor(actSeconds.current / 3600)}ч. ${Math.floor(actSeconds.current / 60)}мин. ${60 - ((Math.ceil(actSeconds.current / 60) * 60) - actSeconds.current)}сек.`
            const usersChat = [actTrueEmail.current, trueParamEmail]
            await sendMess('call', resultTimeCall, [], null, [], '', actTrueEmail.current, null, null, null, null, null, null, null, null, [], null, trueParamEmail, null, null, null, usersChat)
        }
    }

    if (callStatus === 'call') {
        mainShow = <h2>Звонок...</h2>
    } else if (callStatus === 'active') {
        mainShow = <div>
            <Timer seconds={seconds} setSeconds={setSeconds}/>
            <h2>Активный звонок</h2>
            <CallEnd peer={peer} friendPeer={friendPeer} callMess={callMess}/>
            <p>{connState}</p>
        </div>
    }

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
            setPeerId(id);    
        });

        peerInstance.on('call', async(call) => {
            const email = localStorage.getItem('photogram-enter')
            const paramEmail = params.email
            let trueParamEmail = ''
            if (paramEmail) {
                const paramArr = Array.from(paramEmail)
                const newParamArr = paramArr.map(el => {
                    if (el !== '4' && el !== '0') {
                        return el
                    }
                })
                const resultParamArr = newParamArr.map(el => {
                    if (el !== '%') {
                        return el
                    } else {
                        return '@'
                    }
                })
                trueParamEmail = resultParamArr.join('')
            }
            const dataForCall = await fetch('http://localhost:4000/users-controller/data/call', {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ trueParamEmail }),
                credentials: 'include',
            }) 
            const resultDataForCall = await dataForCall.json()
            if (call.peer === resultDataForCall.friendPeer) {
                console.log('Звонок')
                call.on('stream', (remoteAudio) => {
                    if (remoteAudioRef.current) {
                        remoteAudioRef.current.srcObject = remoteAudio;
                    }
    
                    if (remoteVideoRef.current) {
                        remoteVideoRef.current.srcObject = remoteAudio;
                    }
                })
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream
                }
                call.answer(stream)
                setCall(call)
                setCallStatus('active')
            }
        })

        peerInstance.on('connection', (connection) => {
            connection.on('data', async(data: any) => {
                if (data.type === 'callEnd') {
                    await callMess()
                    window.close()
                } else if (data.type === 'peerId') {
                    if (peer.current) {
                        const activeConnection = peer.current.connect(data.peerId)
                        if (activeConnection) {
                            connectionPeer.current = activeConnection
                        }
                    }
                    setFriendPeer(data.peerId)
                } else if (data.type === 'cameraTurnOn') {
                    setVideoShow('block')
                } else if (data.type === 'cameraTurnOff') {
                    setVideoShow('none')
                }
            })
        })

        window.addEventListener('offline', () => {
            setDisconnect(true)
        })

        window.addEventListener('online', () => {
            setDisconnect(false)
        })

        window.addEventListener('beforeunload', () => {
            connectionPeer.current?.send({type: 'callEnd'})
        })
    }, [])

    useEffect(() => {
        const addPeer = async () => {
            const peerId = ''
            await fetch('http://localhost:4000/users-controller/add/peer', {
                method: "PATCH",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ peerId }),
                credentials: 'include',
            })
        }
        addPeer()
    }, [peerId])

    useEffect(() => {
        actTrueEmail.current = trueEmail
    }, [trueEmail])

    useEffect(() => {
        actSeconds.current = seconds
    }, [seconds])

    useEffect(() => {
        if (trueParamEmail !== '' && peerId !== '') {
            const getDataForCall = async () => {
                const callStatus = await getCallStatus(trueParamEmail)
                if (callStatus === 'OK') {
                    const dataForCall = await fetch('http://localhost:4000/users-controller/data/call', {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ trueParamEmail }),
                        credentials: 'include',
                    })
                    const resultDataForCall = await dataForCall.json()
                    setCallStatus('call')   
                    const signalConnection = peer.current?.connect(resultDataForCall.friendPeer)
                    if (signalConnection) {
                        console.log('Connection open status:', signalConnection.open)
                        signalConnection.on('open', () => {
                            console.log('Here')
                            console.log(`Name: ${resultDataForCall.name}`)
                            console.log(`Peer: ${resultDataForCall.friendPeer}`)
                            signalConnection.send({
                                type: 'call_perm',
                                message: {name: resultDataForCall.name, peerId: peerId},
                            })
                        })
                    }
                } else {
                    alert('Этот пользователь ограничил звонки')
                }
            }
            getDataForCall()
        }
    }, [trueParamEmail, peerId])

    return (
        <div>
            <audio ref={remoteAudioRef} autoPlay={true}/>
            {mainShow}
            {showCallControl}
            <Camera call={call} peer={peer} friendPeer={friendPeer} setMiniVideoShow={setMiniVideoShow}/>
            <VideoFriend remoteVideoRef={remoteVideoRef} videoShow={videoShow}/>
            <VideoLocal localVideoRef={localVideoRef} miniVideoShow={miniVideoShow}/>
        </div>
    )
}

export default CallPage