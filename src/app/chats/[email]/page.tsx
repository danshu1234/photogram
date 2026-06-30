'use client'

import { ChangeEvent, FC, useEffect, useRef, useState } from "react"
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


export interface SendPhoto{
    file: File;
    base64: string;
}

const UserChat: FC = () => {
    
    const { startRecording, stopRecording, mediaBlobUrl } = useReactMediaRecorder({audio: true})

    const { seconds, minutes, isRunning, start, pause, reset } = useStopwatch({ autoStart: false });

    const messageRef = useRef <HTMLDivElement> (null)
    const ref = useRef <HTMLDivElement> (null)

    const router = useRouter()
    
    const socket = io('http://localhost:4000')

    const {} = useCheckReg()
    const {} = useOnlineStatus()
    const { secretKey } = useCheckPrivateKey()

    const [socketId, setSocketId] = useState ('')

    const { trueEmail, setTrueEmail } = useGetEmail()
    const { trueParamEmail, setTrueParamEmail } = useGetTrueParamEmail()

    const [isScrollDown, setIsScrollDown] = useState <boolean> (false)
    const [isButtonDown, setIsButtonDown] = useState <boolean> (false)
    const [deleteMess, setDeleteMess] = useState <string[] | null> (null)
    const [createVoting, setCreateVoting] = useState <boolean> (false)
    const [allUsers, setAllUsers] = useState <UserInterface[]> ([])
    const [admin, setAdmin] = useState <string[]> ([])
    const [entrants, setEntrants] = useState <boolean> (false)
    const [participantsChat, setParticipantsChat] = useState <string[] | null> (null)
    const [nameChat, setNameChat] = useState <string> ('')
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
    let banBtn;
    let showGifs;
    let showVideoSend;
    let chatName;
    let showUsers;
    let usersInter;
    let messInter;


    if (participantsChat) {
        if (!trueParamEmail.includes('@') && allUsers.length !== 0) {
            showUsers = <p onClick={() => setEntrants(true)}>Участники</p>
        }
    }

    if (trueParamEmail.includes('@')) {
        if (trueEmail === trueParamEmail) {
            chatName = <h3 className="chat-user-name">Избранное</h3>
        } else {
            chatName = <h3 className="chat-user-name" onClick={() => window.location.href=`/${trueParamEmail}`}>{trueParamEmail}</h3>
        }
    } else {
        chatName = <h3 className="chat-user-name">{nameChat}</h3>
    }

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

    if (trueEmail !== trueParamEmail) {
        if (Array.isArray(myBanArr)) {
            if (myBanArr.includes(trueParamEmail)) {
                banBtn = <BanBtn trueParamEmail={trueParamEmail} banStatus={false} myBanArr={myBanArr} setMyBanArr={setMyBanArr}/>
            } else {
                banBtn = <BanBtn trueParamEmail={trueParamEmail} banStatus={true} myBanArr={myBanArr} setMyBanArr={setMyBanArr}/>
            }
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

    useEffect(() => {
        console.log('Ban: ')
        console.log(myBanArr)
    }, [myBanArr])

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
            usersInter = <PartChat participantsChat={participantsChat} setEntrans={setEntrants} admin={admin} trueEmail={trueEmail} trueParamEmail={trueParamEmail} setParticipantsChat={setParticipantsChat} messages={messages} setMessages={setMessages} succesSend={succesSend} allUsers={allUsers}/>
        }
    }

    const getUsers = async () => {
        const users = await fetch('http://localhost:4000/chats-controller/get/group/users', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
        const resultUsers = await users.json()
        if (resultUsers.usersGroup !== 'PART_ERR') {
            console.log(resultUsers)
            setParticipantsChat(resultUsers.usersGroup)
            setAdmin(resultUsers.admin)
        } 
    }

    const getChatId = async () => {
        const chatUserId = await fetch('http://localhost:4000/chats-controller/chat/id', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
        const resultChatUserId = await chatUserId.text()
        setChatId(resultChatUserId)
    }

    const getAllUsers = async () => {
      const allUsers = await fetch('http://localhost:4000/users-controller/get/all/users')
      const resultUsers = await allUsers.json()
      console.log('Here')
      setAllUsers(resultUsers)
    }

    const getNameChat = async () => {
        const chatName = await fetch(`http://localhost:4000/chats-controller/chat/name/${trueParamEmail}`)
        const resultChatName = await chatName.text()
        setNameChat(resultChatName)
    }

    const scrollDown = () => {
        if (ref.current) {
            ref.current.scrollTop = ref.current.scrollHeight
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

    const getUsersChat = async () => {
        if (!trueParamEmail.includes('@')) {
            const usersChat = await fetch('http://localhost:4000/chats-controller/get/users/chat', {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ trueParamEmail }),
                credentials: 'include',
            })
            const resultUsersChat = await usersChat.json()
            setUsersChat(resultUsersChat)
        } else {
            const resultUsersChat = [trueEmail, trueParamEmail]
            setUsersChat(resultUsersChat)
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

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newSendPhoto: SendPhoto = {
                    file: file,
                    base64: event.target?.result as string,
                }
                setImageBase64([...imageBase64, newSendPhoto]);
            };
            reader.readAsDataURL(file);
        }
    };

    const zeroMess = async (trueParamEmail: string) => {
        await fetch('http://localhost:4000/chats-controller/zero/mess', {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
    }


    const getBanArr = async () => {
        const banArr = await fetch(`http://localhost:4000/chats-controller/get/ban/mess/${trueParamEmail}`)
        const resultBanArr = await banArr.json()
        setUsersBan(resultBanArr)
    }

    const getMyBanArr = async () => {
        const banArr = await fetch('http://localhost:4000/chats-controller/get/my/ban/mess', {
            method: "GET",
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        })
        const resultBanArr = await banArr.json()
        setMyBanArr(resultBanArr)
    }

    const sendFiles = async () => {
        for (let file of files) {
            await sendMess('file', inputMess, imageBase64, videoFile, messages, editMess, trueEmail, setMessages, answMess, setAnswMess, setImageBase64, setVideoFile, setInputMess, setOverStatus, setFiles, files, succesSend, trueParamEmail, backUpMess, setEditMess, setProcessSendMess, usersChat, undefined, file.name, file)
        }
    }

    const getUserPermAndSubs = async () => {
        const getPermData = await fetch('http://localhost:4000/chats-controller/get/perm/data', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
        const resultPermData = await getPermData.json()
        setMySubs(resultPermData.mySubs)
        setUserSubs(resultPermData.friendSubs)
        setUserPermMess(resultPermData.friendPermMess)
    }

    const openChat = async () => {
        await fetch('http://localhost:4000/chats-controller/open/chat', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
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
        console.log('Files: ')
        console.log(files)
    }, [files])


    useEffect(() => {
        const handleGlobalKeyPress = (event: any) => {
          if (event.key === 'Enter') {
            setVideoFile(prev => {
                if (prev) {
                    sendMess('video', inputMess, imageBase64, videoFile, messages, editMess, trueEmail, setMessages, answMess, setAnswMess, setImageBase64, setVideoFile, setInputMess, setOverStatus, setFiles, files, succesSend, trueParamEmail, backUpMess, setEditMess, setProcessSendMess, usersChat)
                    return prev
                } else {
                    setFiles(prevFiles => {
                        if (prevFiles.length !== 0) {
                            sendFiles()
                            return prevFiles
                        } else {
                            sendMess('text', inputMess, imageBase64, videoFile, messages, editMess, trueEmail, setMessages, answMess, setAnswMess, setImageBase64, setVideoFile, setInputMess, setOverStatus, setFiles, files, succesSend, trueParamEmail, backUpMess, setEditMess, setProcessSendMess, usersChat)
                            return prevFiles
                        }
                    })
                    return prev
                }
            })
          } else if (event.key === 'Delete') {
            if (deleteMess === null) {
                setDeleteMess([])
            }
          }
        };   

        document.addEventListener('keydown', handleGlobalKeyPress);     
        
        return () => {
          document.removeEventListener('keydown', handleGlobalKeyPress);
        };
    })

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
        if (trueParamEmail !== '' && trueEmail !== '' && secretKey !== '') {
            getMessages(trueParamEmail, setPinMess, setMessages, trueEmail)
            if (trueParamEmail.includes('@')) {
                getBanArr()
            }
            if (!trueParamEmail.includes('@')) {
                getNameChat()
            }
            getMyBanArr()
            getUserPermAndSubs()
            zeroMess(trueParamEmail)
            openChat()
            getChatId()
            getUsersChat()
            getUsers()
            getAllUsers()
        }
    }, [trueParamEmail, trueEmail, secretKey])

    useEffect(() => {
        if (messages) {
            if (!isScrollDown) {
                scrollDown()
                setIsScrollDown(true)
            }
        }
    }, [messages])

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
        socket.on('connect', () => {
            if (socket.id) {
                setSocketId(socket.id)
            }
        })

        socket.on('replyMessage', async(message: {type: string, user: {email: string, name: string, sender: string}, text: any, photos: PhotoMess[], date: string, id: string | string[], ans: string, socketId?: string, mess: Message[] | string, typeMess: string, per: string, reactions: {reaction: string, users: string[]}[], votes: {id: string, option: string, users: string[]}[], users?: string[]}) => {
            if (message.type === 'message') {
                setTrueParamEmail(prev => {
                    if ((!message.user.email.includes('@') && prev === message.user.email) || (message.user.email.includes('@') && prev === message.user.sender)) {
                        setTrueEmail((prevTrueEmail: string) => {
                            setMessages(prevMess => {
                                if (prevMess) {
                                    if (typeof message.id === 'string') {
                                        if (message.typeMess === 'vote') {
                                            const newMess = decryptMess([...prevMess, {user: message.user.sender, text: message.text, id: message.id, photos: message.photos, date: message.date, typeMess: message.typeMess, ans: message.ans, controls: false, per: message.per, pin: false, read: [], sending: false, reactions: [], votes: message.votes, allUserVotes: []}], prevTrueEmail)
                                            return newMess
                                        }
                                        const newMess = decryptMess([...prevMess, {user: message.user.sender, text: message.text, id: message.id, photos: message.photos, date: message.date, typeMess: message.typeMess, ans: message.ans, controls: false, per: message.per, pin: false, read: [], sending: false, reactions: []}], prevTrueEmail)
                                        console.log('New mess: ')
                                        console.log(newMess)
                                        return newMess
                                    } else {
                                        return prevMess
                                    }
                                } else {
                                    return prevMess
                                }
                            })
                            return prevTrueEmail
                        })
                        const readMess = async () => {
                            const targetEmail = message.user.email
                            await fetch('http://localhost:4000/chats-controller/read/mess', {
                                method: "POST",
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({ targetEmail })
                            })
                        }
                        readMess()
                    }
                    return prev
                })
                setTrueParamEmail(paramPrev => {
                    zeroMess(paramPrev)
                    return paramPrev
                })
                const user = message.user
                if (document.visibilityState !== 'visible') {
                    setTrueEmail(prevTrueEmail => {
                        getUserChats(prevTrueEmail, user)
                        return prevTrueEmail
                    })
                }
                const userSocket = message.socketId
                await fetch(`http://localhost:4000/chats-controller/zero/mess/count/${userSocket}`)
            } else if (message.type === 'typing') {
                setTrueParamEmail(prev => {
                    setTrueEmail(prevTrueEmail => {
                        if (message.user.email === prev && prevTrueEmail !== message.user.email) {
                            console.log('typing')
                            setTyping('Печатает...')
                        }
                        return prevTrueEmail
                    })
                return prev
                })
            } else if (message.type === 'delete') {
                setMessages(prev => {
                    if (prev) {
                        if (typeof message.id !== 'string') {
                            const newMess = prev.map(el => {
                                if (message.id.includes(el.id)) {
                                    return false
                                } else {
                                    return el
                                }
                            })
                            const resultNewMess = newMess.filter(el => el !== false)
                            return resultNewMess
                        } else {
                            return prev
                        }
                    } else {
                        return prev
                    }
                });
            } else if (message.type === 'editMess') {
                if (message.mess) {
                    setTrueParamEmail(prev => {
                        setTrueEmail(prevTrueEmail => {
                            setMessages(prevMessages => {
                                if (prevMessages) {
                                    const myMess = prevMessages.map(el => {
                                        if (el.id === message.mess) {
                                            return {
                                                ...el,
                                                text: message.text,
                                                controls: false,
                                            }
                                        } else {
                                            return {
                                                ...el,
                                                controls: false,
                                            }
                                        }
                                    })
                                    const resultMess = decryptMess(myMess, prevTrueEmail)
                                    return resultMess
                                } else {
                                    return prevMessages
                                }
                            })
                            return prevTrueEmail
                        })
                        return prev
                    })
                }
            } else if (message.type === 'startVoice') {
                setTrueParamEmail(prev => {
                    setTrueEmail(prevTrueEmail => {
                        if (message.user.email === prev && prevTrueEmail !== message.user.email) {
                            console.log('typing')
                            setTyping('Записывает голосовое...')
                        }
                        return prevTrueEmail
                    })
                return prev
                })
            } else if (message.type === 'stopVoice') {
                setTrueParamEmail(prev => {
                    if (prev === message.user.email) {
                        setTyping('')
                    }
                    return prev
                })
            } else if (message.type === 'readMess') {
                setMessages(prev => {
                    if (prev) {
                        const resultMess = prev.map(el => {
                            const resultRead = el.read.map(element => {
                                if (element.user === message.user.sender) {
                                    return {
                                        user: element.user,
                                        read: true,
                                    }
                                } else {
                                    return element
                                }
                            })
                            return {...el, read: resultRead}
                        })
                        return resultMess
                    } else {
                        return prev
                    }
                })
            } else if (message.type === 'openChat') {
                console.log('User: ')
                console.log(message.user)
                setTrueParamEmail(prevTrueParamEmail => {
                    if (prevTrueParamEmail === message.user.sender) {
                        setMessages(prevMessages => {
                            if (prevMessages) {
                                const resultMess = prevMessages.map(el => {
                                    const resultRead = el.read.map(element => {
                                        if (element.user === message.user.sender) {
                                            return {
                                                user: element.user,
                                                read: true,
                                            }
                                        } else {
                                            return element
                                        }
                                    })
                                    return {...el, read: resultRead}
                                })
                                return resultMess
                            } else {
                                return prevMessages
                            }
                        })
                        return prevTrueParamEmail
                    } else {
                        return prevTrueParamEmail
                    }
                })
            } else if (message.type === 'reaction') {
                setMessages(prevMessages => {
                    if (prevMessages) {
                        const newMessages = prevMessages.map(el => {
                            if (el.id === message.id) {
                                return {
                                    ...el,
                                    reactions: message.reactions,
                                }
                            } else {
                                return el
                            }
                        })
                        return newMessages
                    } else {
                        return prevMessages
                    }
                })
            }
        });
    }, [])
    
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
        console.log(messages)
    }, [messages])

    useEffect(() => { 
        console.log('Delete mess: ')
        console.log(deleteMess)
    }, [deleteMess])
    
    useEffect(() => {
        if (socketId !== '') {
        const addSocket = async () => {
            await fetch('http://localhost:4000/users-controller/add/socket', {
                method: "PATCH",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ socketId }),
                credentials: 'include',
            })
        }
        addSocket()
        }
    }, [socketId])

    if (videoFile === null) {
        if (files.length === 0) {
            if ((trueEmail !== '' && Array.isArray(usersBan) && mySubs !== null && userSubs !== null && userPermMess !== null) || !trueParamEmail.includes('@')) {
            if (usersBan?.includes(trueEmail) === false || !trueParamEmail.includes('@')) {
                if (userPermMess === 'Все' || (userPermMess === 'Только друзья' && mySubs?.includes(trueParamEmail) && userSubs?.includes(trueEmail)) || !trueParamEmail.includes('@')) {
                    if (participantsChat?.includes(trueEmail)) {
                        showMessInter = <div className="message-input-container">
                            <div className="reply-indicator">
                                {answMess ? <p>{answMess.text}</p> : null}
                                {answMess  ? <div className="reply-close" onClick={() => setAnswMess(null)}>×</div> : null}                        
                            </div>
                            {overStatus === false ? <input 
                                placeholder="Сообщение" 
                                className="message-input"
                                onChange={async(event: ChangeEvent<HTMLInputElement>) => {
                                setInputMess(event.target.value)
                                await fetch('http://localhost:4000/chats-controller/typing', {
                                    method: "POST",
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },
                                    body: JSON.stringify({ trueParamEmail }),
                                    credentials: 'include',
                                })
                                }} 
                                value={inputMess}
                                onDragOver={((e) => {
                                    e.preventDefault()
                                    setOverStatus(true)
                                })}
                            /> : <div style={{width: 300, height: 100, border: '2px solid black'}} onDragOver={((e) => e.preventDefault())} onDragLeave={((e) => {
                                e.preventDefault()
                                setOverStatus(false)
                            })} onDrop={((e) => {
                                if (messages) { 
                                    const resultFiles = e.dataTransfer.files
                                    if (resultFiles.length > 0) {
                                        const resultFile = resultFiles[0]
                                        if (resultFile) {
                                            if (resultFile.type === 'image/png' || resultFile.type === 'image/jpeg') {
                                                const reader = new FileReader();
                                                reader.onload = async (event) => {
                                                    const resultPhoto = event.target?.result as string
                                                    setImageBase64([...imageBase64, {file: resultFile, base64: resultPhoto}])
                                                };
                                                reader.readAsDataURL(resultFile);
                                            } else if (resultFile.type === 'video/mp4') {
                                                setVideoFile({file: resultFile, type: 'video'})
                                            } else {
                                                setFiles([...files, resultFile])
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
                            if (gifsArr.length === 0) {
                                getAllGifs()
                            } else {
                                setGifsArr([])
                            }
                        }}>🎬</div>
                        {startStop === false ? 
                            <div className="record-btn" onClick={async() => {
                                setTimerVoice(true)
                                reset()
                                startRecording()
                                setStartStop(true)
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
                                setTimerVoice(false)
                                pause()
                                setStartStop(false)
                                stopRecording()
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
                        {showVideoSend}
                        {processSendMess === false ? <SendBtn sendMess={sendMess} editMess={editMess} inputMess={inputMess} type='text' imageBase64={imageBase64} messages={messages} setEditMess={setEditMess} trueEmail={trueEmail} trueParamEmail={trueParamEmail} setAnswMess={setAnswMess} setImageBase64={setImageBase64} setVideoFile={setVideoFile} setInputMess={setInputMess} videoFile={videoFile} setMessages={setMessages} setProcessSendMess={setProcessSendMess} backUpMess={backUpMess} succesSend={succesSend} answMess={answMess} setOverStatus={setOverStatus} files={files} setFiles={setFiles} usersChat={usersChat}/> : <ClipLoader/>}
                    </div>
                    <p onClick={async() => {
                        navigator.geolocation.getCurrentPosition((position) => {
                            const resultLocation = `${position.coords.latitude} ${position.coords.longitude}`
                            sendMess('geopos', resultLocation, imageBase64, videoFile, messages, editMess, trueEmail, setMessages, answMess, setAnswMess, setImageBase64, setVideoFile, setInputMess, setOverStatus, setFiles, files, succesSend, trueParamEmail, backUpMess, setEditMess, setProcessSendMess, usersChat)
                        }
                    )
                    }}>Геолокация</p>
                    {messages?.length !== 0 ? <p onClick={() => setCreateVoting(true)}>Опрос</p> : null}
                </div>
                    }
                } else {
                    showMessInter = <div className="restricted-message">
                    <p>Пользователь ограничил отправку сообщений</p>
                </div>
                }
            } else {
                showMessInter = <div className="restricted-message">
                    <p>Пользователь ограничил отправку сообщений</p>
                </div>
            }
        }
        } else {
            showMessInter = <div>
                <p onClick={() => {
                    setFiles([])
                    setOverStatus(false)
                }}>X</p>
                {files.map((item, index) => {
                    let resultSrc: string = ''
                    if (item.name.endsWith('.docx')) {
                        resultSrc = '/images/7271005.png'
                    } else if (item.name.endsWith('.xlsx')) {
                        resultSrc = '/images/9496502.png'
                    } else if (item.name.endsWith('.pdf')) {
                        resultSrc = '/images/0xpj6n9hwyvcgr2cbtz4smr9l128iht4.png'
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
                            setFiles([...files, resultFile])
                        };
                        reader.readAsDataURL(resultFile);
                    }
                }}/>
                <button onClick={sendFiles}>Отправить</button>
            </div>
        }
    } else {
        showMessInter = <div className="restricted-message">
            <p>Видеофайл</p>
        </div>
    }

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
            <div className="chat-header">
                {chatName}
                {(trueEmail !== trueParamEmail && trueParamEmail.includes('@')) ? <button onClick={() => window.open(`/call/${trueParamEmail}`, '_blank')}>Позвонить</button> : null}
                {(trueEmail !== trueParamEmail && trueParamEmail.includes('@')) ? <div className="online-status">
                    <span className={`status-dot ${onlineStatus === 'Online' ? 'online' : 'offline'}`}></span>
                    <span>{onlineStatus}</span>
                </div> : null}
                {bonuceAction === true ? <div className="chat-actions">
                    {(participantsChat && !trueParamEmail.includes('@') && participantsChat.includes(trueEmail)) ? <p onClick={async() => exitChat(trueEmail, setMessages, trueParamEmail, succesSend, participantsChat, messages)}>Выйти из чата</p> : null}
                    {banBtn}
                    {messages?.length !== 0 ? <button className="files-btn" onClick={() => window.location.href=`/files/${trueParamEmail}`}>Файлы чата</button> : null}
                    {showUsers}
                    <button className="close-actions-btn" onClick={() => setBonuceAction(false)}>✕</button>
                </div> : <button className="show-actions-btn" onClick={() => setBonuceAction(true)}>⋮</button>}
            </div>

            <div className="typing-indicator">
                {typing && <p>{typing}</p>}
            </div>

            {sucCopy === true ? <div className="copy-notification"><p>Текст успешно скопирован!</p></div> : null}
            
            {videoMessId ? <Video videoMessId={videoMessId} setVideoMessId={setVideoMessId} trueParamEmail={trueParamEmail}/> : null}

            {pinMess ? <div onClick={() => {
                scrollToMessage(pinMess.pinMessages[pinMess.messIndex].id)
                if (pinMess.pinMessages.length !== 1) {
                    if (pinMess.direction === 'up') {
                        if ((pinMess.messIndex) > (pinMess.pinMessages.length)) {
                            setPinMess({pinMessages: pinMess.pinMessages, messIndex: pinMess.messIndex + 1, direction: pinMess.direction})
                        } else if ((pinMess.messIndex) === (pinMess.pinMessages.length - 1)) {
                            setPinMess({pinMessages: pinMess.pinMessages, messIndex: pinMess.messIndex - 1, direction: 'down'})
                        }
                    } else if (pinMess.direction === 'down') {
                        if ((pinMess.messIndex) > 0) {
                            setPinMess({pinMessages: pinMess.pinMessages, messIndex: pinMess.messIndex - 1, direction: pinMess.direction})
                        } else if ((pinMess.messIndex) === 0) {
                            setPinMess({pinMessages: pinMess.pinMessages, messIndex: pinMess.messIndex + 1, direction: 'up'})
                        }
                    }
                }
            }}>
                <p>{pinMess.pinMessages[pinMess.messIndex].text} </p><span>#{pinMess.messIndex + 1}</span>
            </div> : null}

            {messages?.length !== 0 ? <SearchMess messages={messages} messFindInput={messFindInput} setMessFind={setMessFind} setMessFindInput={setMessFindInput}/> : null}
            {messFind ? <div>
                {messFind.length !== 0 ? <ul>
                    {messFind.map((item, index) => <li key={index} onClick={() => scrollToMessage(item.id)}><div><p>{item.text}</p><p>{item.date}</p></div></li>)}
                </ul> : <p>Ничего не найдено</p>}
            </div> : null}

            {isButtonDown ? <img src='/images/chevron_5469662.png' width={50} height={50} onClick={scrollDown}/> : null}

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

            {photos}
            {showGifs}
            {messInter}
        </div>
    )
}

export default UserChat