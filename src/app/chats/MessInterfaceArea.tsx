'use client'

import React, { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import UserInterface from "../UserInterface"
import sendMess from "./[email]/sendMess";
import { Message, PhotoMess } from "@/app/Chat"
import AnsMess from "./[email]/Answ";
import { SendPhoto } from "./[email]/page";
import SendBtn from "../SendBtn";
import backUpMess from "../backupMess";
import { ClipLoader } from "react-spinners";

interface MessAreProps{
    type: string;
    answMess: AnsMess | null;
    setAnswMess: Function;
    overStatus: boolean;
    setInputMess: Function;
    trueParamEmail: string;
    inputMess: string;
    setOverStatus: Function;
    setImageBase64: Function;
    setVideoFile: Function;
    setFiles: Function;
    gifsArr: string[];
    getAllGifs: Function;
    setGifsArr: Function;
    startStop: boolean;
    setTimerVoice: Function;
    reset: any;
    startRecording: Function;
    setStartStop: Function;
    pause: Function;
    stopRecording: Function;
    showVideoSend: React.ReactNode;
    processSendMess: boolean;
    messages: Message[] | null;
    imageBase64: SendPhoto[];
    files: File[];
    editMess: string;
    setEditMess: Function;
    trueEmail: string;
    videoFile: {file: File, type: string} | null;
    setMessages: Function;
    setProcessSendMess: Function;
    succesSend: Function;
    usersChat: string[];
    setCreateVoting: Function;
    sendFiles: Function;
}

const MessArea: FC <MessAreProps> = (props) => {

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newSendPhoto: SendPhoto = {
                    file: file,
                    base64: event.target?.result as string,
                }
                props.setImageBase64([...props.imageBase64, newSendPhoto]);
            };
            reader.readAsDataURL(file);
        }
    };

    let showMessArea;

    if (props.type === 'ordinary') {
        showMessArea = <div className="message-input-container">
                            <div className="reply-indicator">
                                {props.answMess ? <p>{props.answMess.text}</p> : null}
                                {props.answMess  ? <div className="reply-close" onClick={() => props.setAnswMess(null)}>×</div> : null}                        
                            </div>
                            {props.overStatus === false ? <input 
                                placeholder="Сообщение" 
                                className="message-input"
                                onChange={async(event: ChangeEvent<HTMLInputElement>) => {
                                props.setInputMess(event.target.value)
                                const trueParamEmail = props.trueParamEmail
                                await fetch('http://localhost:4000/chats-controller/typing', {
                                    method: "POST",
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({ trueParamEmail }),
                                    credentials: 'include',
                                })
                                }} 
                                value={props.inputMess}
                                onDragOver={((e) => {
                                    e.preventDefault()
                                    props.setOverStatus(true)
                                })}
                            /> : <div style={{width: 300, height: 100, border: '2px solid black'}} onDragOver={((e) => e.preventDefault())} onDragLeave={((e) => {
                                e.preventDefault()
                                props.setOverStatus(false)
                            })} onDrop={((e) => {
                                if (props.messages) { 
                                    const resultFiles = e.dataTransfer.files
                                    if (resultFiles.length > 0) {
                                        const resultFile = resultFiles[0]
                                        if (resultFile) {
                                            if (resultFile.type === 'image/png' || resultFile.type === 'image/jpeg') {
                                                const reader = new FileReader();
                                                reader.onload = async (event) => {
                                                    const resultPhoto = event.target?.result as string
                                                    props.setImageBase64([...props.imageBase64, {file: resultFile, base64: resultPhoto}])
                                                };
                                                reader.readAsDataURL(resultFile);
                                            } else if (resultFile.type === 'video/mp4') {
                                                props.setVideoFile({file: resultFile, type: 'video'})
                                            } else {
                                                props.setFiles([...props.files, resultFile])
                                            }
                                        }
                                    }
                                    e.preventDefault()
                                }
                            })}>
                                <p>Копировать файл</p>
                            </div>}
                    <div className="input-group">
                        <label className="file-upload-btn">
                            📎
                        <input type="file" accept="image/*" onChange={handleFileChange} onDrop={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                        }} className="file-input"/>
                        </label>
                        <div className="gif-btn" onClick={() => {
                            if (props.gifsArr.length === 0) {
                                props.getAllGifs()
                            } else {
                                props.setGifsArr([])
                            }
                        }}>🎬</div>
                        {props.startStop === false ? 
                            <div className="record-btn" onClick={async() => {
                                props.setTimerVoice(true)
                                props.reset()
                                props.startRecording()
                                props.setStartStop(true)
                                const trueParamEmail = props.trueParamEmail
                                await fetch('http://localhost:4000/chats-controller/start/voice', {
                                    method: "POST",
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({ trueParamEmail }),
                                    credentials: 'include',
                                })
                            }}>🎤</div> : 
                            <div className="stop-record-btn" onClick={async() => {
                                props.setTimerVoice(false)
                                props.pause()
                                props.setStartStop(false)
                                props.stopRecording() 
                                const trueParamEmail = props.trueParamEmail
                                await fetch('http://localhost:4000/chats-controller/stop/voice', {
                                    method: "POST",
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({ trueParamEmail }),
                                    credentials: 'include',
                                })
                            }}>⏹️</div>
                        }
                        {props.showVideoSend}
                        {props.processSendMess === false ? <SendBtn sendMess={sendMess} editMess={props.editMess} inputMess={props.inputMess} type='text' imageBase64={props.imageBase64} messages={props.messages} setEditMess={props.setEditMess} trueEmail={props.trueEmail} trueParamEmail={props.trueParamEmail} setAnswMess={props.setAnswMess} setImageBase64={props.setImageBase64} setVideoFile={props.setVideoFile} setInputMess={props.setInputMess} videoFile={props.videoFile} setMessages={props.setMessages} setProcessSendMess={props.setProcessSendMess} backUpMess={backUpMess} succesSend={props.succesSend} answMess={props.answMess} setOverStatus={props.setOverStatus} files={props.files} setFiles={props.setFiles} usersChat={props.usersChat}/> : <ClipLoader/>}
                    </div>
                    <p onClick={async() => {
                        navigator.geolocation.getCurrentPosition((position) => {
                            const resultLocation = `${position.coords.latitude} ${position.coords.longitude}`
                            sendMess('geopos', resultLocation, props.imageBase64, props.videoFile, props.messages, props.editMess, props.trueEmail, props.setMessages, props.answMess, props.setAnswMess, props.setImageBase64, props.setVideoFile, props.setInputMess, props.setOverStatus, props.setFiles, props.files, props.succesSend, props.trueParamEmail, backUpMess, props.setEditMess, props.setProcessSendMess, props.usersChat)
                        }
                    )
                }}>Геолокация</p>
            {props.messages?.length !== 0 ? <p onClick={() => props.setCreateVoting(true)}>Опрос</p> : null}
        </div>
    } else if (props.type === 'ban') {
        showMessArea = <div>
            <p>Пользователь ограничил отправку сообщений</p>
        </div>
    } else if (props.type === 'file') {
        showMessArea = <div>
            <p onClick={() => {
                props.setFiles([])
                props.setOverStatus(false)
            }}>X</p>
            {props.files.map((item, index) => {
                let resultSrc: string = ''
                if (item.name.endsWith('.docx')) {
                    resultSrc = '/images/7271005.png'
                } else if (item.name.endsWith('.xlsx')) {
                    resultSrc = '/images/9496502.png'
                } else if (item.name.endsWith('.pdf')) {
                    resultSrc = '/images/0xpj6n9hwyvcgr2cbtz4smr9l128iht4.png'
                } else if (item.name.endsWith('mp3')) {
                    resultSrc = '/images/icons8-music-mp3-50.png'
                }
                return <div key={index}>
                    <img src={resultSrc} width={60} height={60}/>
                    <p>{item.name}</p>
                </div>
            })}
            <input type="file" accept=".xlsx, .docx, .pdf" onChange={(e: ChangeEvent<HTMLInputElement>) => {
                const resultFile = e.target.files?.[0];
                if (resultFile) {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        props.setFiles([...props.files, resultFile])
                    };
                    reader.readAsDataURL(resultFile);
                }
            }}/>
            <button onClick={() => props.sendFiles()}>Отправить</button>
        </div>
    }

    return (
        <div> 
            {showMessArea}
        </div>
    )
}

export default MessArea