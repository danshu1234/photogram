'use client'

import { ChangeEvent, FC, useActionState, useEffect, useRef, useState } from "react"
import useGetTrueParamEmail from "@/app/useGetTrueParamEmail"
import useGetEmail from "@/app/useGetEmail"
import { Message, PhotoMess } from "@/app/Chat"
import { io } from "socket.io-client";
import { useReactMediaRecorder } from "react-media-recorder"
import getMessIdAndDate from "@/app/getMessIdAndDate"
import SendBtn from "@/app/SendBtn"
import MessDisplay from "@/app/MessDisplay"
import gifs from "@/app/gifs"
import useCheckReg from "@/app/CheckReg"
import getUserChats from "@/app/getChats"
import "./UserChat.css"
import Call from "@/app/Call"
import { useRouter } from 'next/navigation'
import useOnlineStatus from "@/app/useOnlineStatus"
import Video from "@/app/Video"
import { ClipLoader } from "react-spinners"
import backUpMess from '@/app/backupMess'
import AnchorLink from 'react-anchor-link-smooth-scroll'
import { Link, scroller } from "react-scroll"
import BanBtn from "./BanBtn"
import Gifs from "./Gifs"
import sendMess from "./sendMess"
import PinMessInter from "../PinMessInter"
import getMessages from "../getMessages"
import getGifs from "./getGifs"
import SearchMess from "./SearchMess"
import decryptMess from "../decrpytMess"
import useCheckPrivateKey from "@/app/useCheckPrivateKey"
import Geopos from "./Geopos"
import { useStopwatch } from 'react-timer-hook';
import PartChat from "./ParticipChat"
import UserInterface from "@/app/UserInterface"
import AnsMess from "./Answ"
import exitChat from './LeaveChat'
import CreateVoting from "./VotingCreate"
import DeleteManyMess from "../DeleteManyMess"
import Scroll from "../Scroll"
import PressKey from "../KeyPress"
import MessArea from "../MessInterfaceArea"
import { getMyBanArr, getUserPermAndSubs, zeroMess, openChat, getUsersChat, getChatId, getUsers, getBanArr } from '../actionStart'
import NameChat from "../NameChat"
import useSocket from '../useSocket'
import Header from "../Header"
import Pin from "../Pin"
import useStartAction from '../useStartAction'
import getCallStatus from '../../getCallStatus'


export interface SendPhoto{
    file: File;
    base64: string;
}

const UserChat: FC = () => {
    
    const { startRecording, stopRecording, mediaBlobUrl } = useReactMediaRecorder({audio: true})

    const { seconds, minutes, isRunning, start, pause, reset } = useStopwatch({ autoStart: false });

    const ref = useRef <HTMLDivElement> (null)
    const messageRef = useRef <HTMLDivElement> (null)

    const router = useRouter()
    

    const {} = useCheckReg()
    const {} = useOnlineStatus()
    const { secretKey } = useCheckPrivateKey()


    const { trueEmail, setTrueEmail } = useGetEmail()
    const { trueParamEmail, setTrueParamEmail } = useGetTrueParamEmail()

    const [banCallUsers, setBanCallUsers] = useState <string[] | null> (null)
    const [callPerm, setCallPerm] = useState <string | null> (null)
    const [isButtonDown, setIsButtonDown] = useState <boolean> (false)
    const [deleteMess, setDeleteMess] = useState <string[] | null> (null)
    const [createVoting, setCreateVoting] = useState <boolean> (false)
    const [admin, setAdmin] = useState <string[]> ([])
    const [entrants, setEntrants] = useState <boolean> (false)
    const [participantsChat, setParticipantsChat] = useState <string[] | null> (null)
    const [usersChat, setUsersChat] = useState <string[]> ([])
    const [timerVoice, setTimerVoice] = useState <boolean> (false)
    const [chatId, setChatId] = useState <string> ('')
    const [geoLocation, setGeoLocation] = useState <{latitude: number, longitude: number} | null> (null)
    const [preview, setPreview] = useState <any> ('')
    const [messFind, setMessFind] = useState <{id: string, text: string, date: string}[] | null> (null)
    const [messFindInput, setMessFindInput] = useState <string> ('')
    const [files, setFiles] = useState <File[]> ([])
    const [pinMess, setPinMess] = useState <PinMessInter | null> (null)
    const [overStatus, setOverStatus] = useState <boolean> (false)
    const [processSendMess, setProcessSendMess] = useState <boolean> (false)
    const [videoMessId, setVideoMessId] = useState <string | null> (null)
    const [videoFile, setVideoFile] = useState <{file: File, type: string} | null> (null)
    const [onlineStatus, setOnlineStatus] = useState <string> ('Offline')
    const [sucCopy, setSucCopy] = useState <boolean> (false)
    const [bonuceAction, setBonuceAction] = useState <boolean> (false)
    const [gifsArr, setGifsArr] = useState <string[]> ([])
    const [startStop, setStartStop] = useState <boolean> (false)
    const [mySubs, setMySubs] = useState <string[] | null> (null)
    const [userSubs, setUserSubs] = useState <string[] | null> (null)
    const [userPermMess, setUserPermMess] = useState <string | null> (null)
    const [editMess, setEditMess] = useState <string> ('')
    const [answMess, setAnswMess] = useState <AnsMess | null> (null)
    const [myBanArr, setMyBanArr] = useState <string[] | null> (null)
    const [usersBan, setUsersBan] = useState <string[] | null> (null)
    const [typing, setTyping] = useState <string> ('')
    const [imageBase64, setImageBase64] = useState <SendPhoto[]> ([])
    const [inputMess, setInputMess] = useState <string> ('')
    const [messages, setMessages] = useState <Message[] | null> (null)
    let showMess;
    let photos;
    let showMessInter;
    let showGifs;
    let showVideoSend;
    let usersInter;
    let messInter;


    const {} = useStartAction(trueParamEmail, trueEmail, secretKey, setMyBanArr, setChatId, setUsersChat, setAdmin, setParticipantsChat, setMessages, setUserSubs, setMySubs, setPinMess, setUserPermMess, setUsersBan)
    const { socketId } = useSocket(setTrueParamEmail, setTrueEmail, setMessages, decryptMess, zeroMess, setTyping)


    if (messages) {
        if (messages.length > 0) {
            showVideoSend = <input type="file" onChange={async(e: ChangeEvent<HTMLInputElement>) => {
            const resultFile = e.target.files?.[0];
                if (resultFile) {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        setVideoFile({file: resultFile, type: 'video'})
                    };
                    reader.readAsDataURL(resultFile);
                }
            }}/>
        }
    }

    const getAllGifs = async () => {
        const resultGifs = await getGifs()
        setGifsArr(resultGifs)
    }

    const scrollToMessage = (messId: string) => {
        scroller.scrollTo(messId, {
            duration: 500,
            smooth: true,
            containerId: 'messages-container', 
            offset: -50
        });
    };

    const succesSend = (mess: Message[], messId: string) => {
        console.log('Messages: ')
        console.log(mess)
        if (messages) {
            const resultMess = mess.map(el => {
                if (el.id === messId) {
                    return {...el, sending: false}
                } else {
                    return el
                }
            })
            setMessages(resultMess)
        }
    }

    if (participantsChat) {
        if (entrants) {
            usersInter = <PartChat participantsChat={participantsChat} setEntrans={setEntrants} admin={admin} trueEmail={trueEmail} trueParamEmail={trueParamEmail} setParticipantsChat={setParticipantsChat} messages={messages} setMessages={setMessages} succesSend={succesSend}/>
        }
    }

    const clearEmojies = () => {
        if (messages) {
            const newMessages = messages.map(el => {
                return {
                    ...el,
                    emojies: false
                }
            })
            setMessages(newMessages)
        }
    }

    const getSaveInput = () => {
        const thisUserInput = localStorage.getItem(trueParamEmail)
        if (thisUserInput) {
            setInputMess(thisUserInput)
        }
    }

    if (gifsArr.length !== 0) {
        showGifs = <Gifs gifsArr={gifsArr} getAllGifs={getAllGifs} setGifsArr={setGifsArr} messages={messages} trueEmail={trueEmail} trueParamEmail={trueParamEmail} answMess={answMess} setInputMess={setInputMess} setMessages={setMessages} backUpMess={backUpMess} succesSend={succesSend} usersChat={participantsChat}/>
    }

    if (imageBase64.length !== 0) {
        photos = <div className="photos-preview">
            <div className="photos-list">
                {imageBase64.map((item, index) => <div key={index} className="photo-item">
                        <div className="photo-remove" onClick={() => {
                            let resultImages = []
                            for (let el of imageBase64) {
                                if (el.base64 !== item.base64) {
                                    resultImages.push(el)
                                }
                            }
                            setImageBase64(resultImages)
                        }}>×</div>
                        <img src={item.base64}/>
                    </div>)}
            </div>
        </div>
    }


    if (messages !== null) {
        if (messages.length === 0) {
            showMess = <div className="empty-chat"><h2>Этот чат пока пуст</h2></div>
        } else if (messages.length !== 0) {
            showMess = <MessDisplay messages={messages} email={trueEmail} trueParamEmail={trueParamEmail} setMessages={setMessages} setAnswMess={setAnswMess} setEditMess={setEditMess} setInputMess={setInputMess} setSucCopy={setSucCopy} setVideoMessId={setVideoMessId} pinMess={pinMess} setPinMess={setPinMess} setGeoLocation={setGeoLocation} chatId={chatId} trueEmail={trueEmail} scrollToMessage={scrollToMessage} deleteMess={deleteMess} setDeleteMess={setDeleteMess} messageRef={messageRef} participantsChat={participantsChat}/>
        }
    } else {
        showMess = <div className="loading-chat"><h2>Загрузка...</h2></div>
    }


    const sendFiles = async () => {
        for (let file of files) {
            await sendMess('file', inputMess, imageBase64, videoFile, messages, editMess, trueEmail, setMessages, answMess, setAnswMess, setImageBase64, setVideoFile, setInputMess, setOverStatus, setFiles, files, succesSend, trueParamEmail, backUpMess, setEditMess, setProcessSendMess, usersChat, undefined, file.name, file)
        }
    }

    useEffect(() => {
        if (typing !== '' && typing !== 'Записывает голосовое...') {
            setTimeout(() => {
                setTyping('')
            }, 1000);
        }
    }, [typing])

    useEffect(() => {
        if (videoFile !== null) {
            setImageBase64([])
        }
    }, [videoFile])

    useEffect(() => {
        if (inputMess !== '') {
            localStorage.setItem(trueParamEmail, inputMess)
        } else {
            localStorage.removeItem(trueParamEmail)
        }
    }, [inputMess])

    useEffect(() => {
        if (sucCopy === true) {
            setTimeout(() => {
                setSucCopy(false)
            }, 2000);
        }
    }, [sucCopy])

    useEffect(() => {
        if (messFindInput === '') {
            setMessFind(null)
        }
    }, [messFindInput])

    useEffect(() => {
        if (mediaBlobUrl !== undefined) {
            const newVoiceMess = async () => {
                const getBase64FromBlobUrl = async (blobUrl: any) => {
                const response = await fetch(blobUrl);
                const blob = await response.blob();
                const base64data = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
        });
        return base64data
        };
                const base64String = await getBase64FromBlobUrl(mediaBlobUrl)

                if (typeof base64String === 'string') {
                    sendMess('voice', base64String, imageBase64, videoFile, messages, editMess, trueEmail, setMessages, answMess, setAnswMess, setImageBase64, setVideoFile, setInputMess, setOverStatus, setFiles, files, succesSend, trueParamEmail, backUpMess, setEditMess, setProcessSendMess, usersChat)
                }
            }
            newVoiceMess()
        }
    }, [mediaBlobUrl])

    
    useEffect(() => {
        if (trueParamEmail !== '' && trueParamEmail.includes('@')) {
                const getStatusOnline = async () => {
                const getUserStatusOnline = await fetch(`http://localhost:4000/users-controller/get/status/online/${trueParamEmail}`)
                const resultUserOnlineStatus = await getUserStatusOnline.json()
                if (resultUserOnlineStatus.status === 'Online') {
                    setOnlineStatus(resultUserOnlineStatus.status)
                } else {
                    setOnlineStatus(`Был(а) в сети ${resultUserOnlineStatus.status}`)
                }
            }
            getStatusOnline()
            getSaveInput()
        }
    }, [trueParamEmail])

    useEffect(() => {
        if (trueParamEmail !== '') {
            const getCallPerm = async () => {
                const resultCallPerm = await getCallStatus(trueParamEmail)
                setCallPerm(resultCallPerm)
            }

            const getMyBanCallUsers = async () => {
                const myBanCallUsers = await fetch('http://localhost:4000/users-controller/get/my/ban/call/users', {
                    method: "GET",
                    credentials: 'include',
                })
                const resultMyBanCallUsers = await myBanCallUsers.json()
                setBanCallUsers(resultMyBanCallUsers)
            }
            getCallPerm()
            getMyBanCallUsers()
        }
    }, [trueParamEmail])

    if (videoFile === null) {
        if (files.length === 0) {
            if ((trueEmail !== '' && Array.isArray(usersBan) && mySubs !== null && userSubs !== null && userPermMess !== null) || !trueParamEmail.includes('@')) {
            if (usersBan?.includes(trueEmail) === false || !trueParamEmail.includes('@')) {
                if (userPermMess === 'Все' || (userPermMess === 'Только друзья' && mySubs?.includes(trueParamEmail) && userSubs?.includes(trueEmail)) || !trueParamEmail.includes('@')) {
                    if (participantsChat?.includes(trueEmail)) {
                        showMessInter = <MessArea type="ordinary" answMess={answMess} setAnswMess={setAnswMess} overStatus={overStatus} setInputMess={setInputMess} trueParamEmail={trueParamEmail} inputMess={inputMess} setOverStatus={setOverStatus} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setFiles={setFiles} gifsArr={gifsArr} getAllGifs={getAllGifs} setGifsArr={setGifsArr} startStop={startStop} setTimerVoice={setTimerVoice} reset={reset} startRecording={startRecording} setStartStop={setStartStop} pause={pause} stopRecording={stopRecording} showVideoSend={showVideoSend} processSendMess={processSendMess} messages={messages} imageBase64={imageBase64} files={files} editMess={editMess} setEditMess={setEditMess} trueEmail={trueEmail} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} succesSend={succesSend} usersChat={usersChat} setCreateVoting={setCreateVoting} sendFiles={sendFiles}/>
                    }
                } else {
                    showMessInter = <MessArea type="ban" answMess={answMess} setAnswMess={setAnswMess} overStatus={overStatus} setInputMess={setInputMess} trueParamEmail={trueParamEmail} inputMess={inputMess} setOverStatus={setOverStatus} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setFiles={setFiles} gifsArr={gifsArr} getAllGifs={getAllGifs} setGifsArr={setGifsArr} startStop={startStop} setTimerVoice={setTimerVoice} reset={reset} startRecording={startRecording} setStartStop={setStartStop} pause={pause} stopRecording={stopRecording} showVideoSend={showVideoSend} processSendMess={processSendMess} messages={messages} imageBase64={imageBase64} files={files} editMess={editMess} setEditMess={setEditMess} trueEmail={trueEmail} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} succesSend={succesSend} usersChat={usersChat} setCreateVoting={setCreateVoting} sendFiles={sendFiles}/>
                }
            } else {
                showMessInter = <MessArea type="ban" answMess={answMess} setAnswMess={setAnswMess} overStatus={overStatus} setInputMess={setInputMess} trueParamEmail={trueParamEmail} inputMess={inputMess} setOverStatus={setOverStatus} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setFiles={setFiles} gifsArr={gifsArr} getAllGifs={getAllGifs} setGifsArr={setGifsArr} startStop={startStop} setTimerVoice={setTimerVoice} reset={reset} startRecording={startRecording} setStartStop={setStartStop} pause={pause} stopRecording={stopRecording} showVideoSend={showVideoSend} processSendMess={processSendMess} messages={messages} imageBase64={imageBase64} files={files} editMess={editMess} setEditMess={setEditMess} trueEmail={trueEmail} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} succesSend={succesSend} usersChat={usersChat} setCreateVoting={setCreateVoting} sendFiles={sendFiles}/>
            }
        }
        } else {
            showMessInter = <MessArea type="file" answMess={answMess} setAnswMess={setAnswMess} overStatus={overStatus} setInputMess={setInputMess} trueParamEmail={trueParamEmail} inputMess={inputMess} setOverStatus={setOverStatus} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setFiles={setFiles} gifsArr={gifsArr} getAllGifs={getAllGifs} setGifsArr={setGifsArr} startStop={startStop} setTimerVoice={setTimerVoice} reset={reset} startRecording={startRecording} setStartStop={setStartStop} pause={pause} stopRecording={stopRecording} showVideoSend={showVideoSend} processSendMess={processSendMess} messages={messages} imageBase64={imageBase64} files={files} editMess={editMess} setEditMess={setEditMess} trueEmail={trueEmail} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} succesSend={succesSend} usersChat={usersChat} setCreateVoting={setCreateVoting} sendFiles={sendFiles}/>
        }
    } else {
        showMessInter = <div className="restricted-message">
            <p>Видеофайл</p>
        </div>
    }

    useEffect(() => {
        console.log('MESSAGES: ')
        console.log(messages)
    }, [messages])

    if (deleteMess === null) {
        messInter = <div>
            {videoFile ? <div>
            <p onClick={() => setVideoFile(null)}>X</p>
            <h3>{videoFile.type === 'video' ? 'Видеофайл' : 'Файл'}</h3>
            {processSendMess === false ? <SendBtn sendMess={sendMess} editMess={editMess} inputMess={videoFile.file.name} type='video' imageBase64={imageBase64} messages={messages} setEditMess={setEditMess} trueEmail={trueEmail} trueParamEmail={trueParamEmail} setAnswMess={setAnswMess} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setInputMess={setInputMess} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} backUpMess={backUpMess} succesSend={succesSend} answMess={answMess} setOverStatus={setOverStatus} files={files} setFiles={setFiles} usersChat={usersChat}/> : <ClipLoader/>}
        </div> : null}
        {showMessInter}
        {preview !== '' ? <img src={preview} width={200} height={200}/> : null}
        {geoLocation ? <Geopos geoLocation={geoLocation} trueParamEmail={trueParamEmail} setGeoLocation={setGeoLocation}/> : null}
        </div>
    } else {
        messInter = <div>
            {deleteMess.length !== 0 ? <DeleteManyMess trueParamEmail={trueParamEmail} deleteMess={deleteMess} setDeleteMess={setDeleteMess} messages={messages} setMessages={setMessages} participantsChat={participantsChat}/> : <p style={{opacity: 0.7}}>Удалить</p>}
            <p onClick={() => setDeleteMess(null)}>Отмена</p>
        </div>
    }


    return (
        <div className="chat-container" onClick={clearEmojies}>
            <Call/>
            <Header trueParamEmail={trueParamEmail} trueEmail={trueEmail} onlineStatus={onlineStatus} bonuceAction={bonuceAction} participantsChat={participantsChat} setMessages={setMessages} succesSend={succesSend} messages={messages} myBanArr={myBanArr} setMyBanArr={setMyBanArr} setEntrants={setEntrants} setBonuceAction={setBonuceAction} callPerm={callPerm} banCallUsers={banCallUsers} setBanCallUsers={setBanCallUsers}/>

            <div className="typing-indicator">
                {typing && <p>{typing}</p>}
            </div>

            {sucCopy === true ? <div className="copy-notification"><p>Текст успешно скопирован!</p></div> : null}
            
            {videoMessId ? <Video videoMessId={videoMessId} setVideoMessId={setVideoMessId} trueParamEmail={trueParamEmail}/> : null}

            <Pin pinMess={pinMess} scrollToMessage={scrollToMessage} setPinMess={setPinMess}/>

            {messages?.length !== 0 ? <SearchMess messages={messages} messFindInput={messFindInput} setMessFind={setMessFind} setMessFindInput={setMessFindInput}/> : null}
            {messFind ? <div>
                {messFind.length !== 0 ? <ul>
                    {messFind.map((item, index) => <li key={index} onClick={() => scrollToMessage(item.id)}><div><p>{item.text}</p><p>{item.date}</p></div></li>)}
                </ul> : <p>Ничего не найдено</p>}
            </div> : null}

            <Scroll messages={messages} scrollRef={ref} isButtonDown={isButtonDown} scrollToMessage={scrollToMessage}/>

            {timerVoice ? <p>{minutes} мин. {seconds} сек.</p> : null}

            {usersInter}

            {createVoting === true ? <CreateVoting sendMess={sendMess} editMess={editMess} inputMess={''} type='video' imageBase64={imageBase64} messages={messages} setEditMess={setEditMess} trueEmail={trueEmail} trueParamEmail={trueParamEmail} setAnswMess={setAnswMess} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setInputMess={setInputMess} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} backUpMess={backUpMess} succesSend={succesSend} answMess={answMess} setOverStatus={setOverStatus} files={files} setFiles={setFiles} usersChat={usersChat} setCreateVoting={setCreateVoting}/> : null}
            
            <div id="messages-container" className="messages-container" ref={ref} onScroll={() => {
                const containerRect = ref.current?.getBoundingClientRect();
                const targetRect = messageRef.current?.getBoundingClientRect()
                if (containerRect && targetRect) {
                    const distanceFromContainerTop = targetRect.top - containerRect.top
                    if (ref.current) {
                        if (ref.current.scrollTop) {
                            const distanceFromScroll = distanceFromContainerTop - ref.current?.scrollTop
                            if (distanceFromScroll > 890) {
                                setIsButtonDown(true)
                            } else {
                                setIsButtonDown(false)
                            }
                        } 
                    }
                }
            }}>
                {showMess}
            </div>

            <PressKey sendMess={sendMess} editMess={editMess} inputMess={inputMess} type='text' imageBase64={imageBase64} messages={messages} setEditMess={setEditMess} trueEmail={trueEmail} trueParamEmail={trueParamEmail} setAnswMess={setAnswMess} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setInputMess={setInputMess} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} backUpMess={backUpMess} succesSend={succesSend} answMess={answMess} setOverStatus={setOverStatus} files={files} setFiles={setFiles} usersChat={usersChat} deleteMess={deleteMess} setDeleteMess={setDeleteMess} sendFiles={sendFiles}/>

            {photos}
            {showGifs}
            {messInter}
        </div>
    )
}

export default UserChat