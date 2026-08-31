'use client'

import { ChangeEvent, FC, useEffect, useRef, useState } from "react"
import useGetEmail from "../useGetEmail"
import Chat from "../Chat"
import { io } from "socket.io-client";
import Message from "../../../server-for-photogram/src/Message";
import UserInterface from "../UserInterface"
import useCheckReg from "../CheckReg";
import styles from './Chats.module.css';
import Call from "../Call";
import useOnlineStatus from "../useOnlineStatus";
import NameSearch from "../NameSearch";
import decryptMess from "./decrpytMess";
import useCheckPrivateKey from '../useCheckPrivateKey'
import { QRCodeSVG } from "qrcode.react";
import buildFormData from "./[email]/formDataBuild";
import getMessIdAndDate from "../getMessIdAndDate";
import nacl from "tweetnacl";
import { decodeBase64 } from "tweetnacl-util";
import encryptMess from "./encryptMess";
import getNotifsMess from "../getNotifsMess";
import CreateGroup from "./CreateGroup";
import exitChat from "./[email]/LeaveChat";
import sendMess from "./[email]/sendMess";
import getChats from './getChatsUser'
import getUserChats from "../getChats";
import { getAllUsers } from "./actionStart";
import ChatDisplay from "./ChatDisplay";
import useSocketChats from './useSocketChats'
import sortChats from "./sortChats";

export interface MessageWithBonuce extends Message{
    origUser: string;
    origId: string;
    origChatId: string;
}

const Chats: FC = () => {
    
    const [socketId, setSocketId] = useState('')

    const {} = useCheckReg()
    const {} = useOnlineStatus()
    const { secretKey } = useCheckPrivateKey()

    const { trueEmail, setTrueEmail } = useGetEmail()
    
    const [allUsers, setAllUsers] = useState <UserInterface[]> ([])
    const [createGroupChat, setCreateGroupChat] = useState <boolean> (false)
    const [shareMess, setShareMess] = useState<MessageWithBonuce | null>(null)
    const [basePerm, setBasePerm] = useState<string>('')
    const [changePerm, setChangePerm] = useState<string>('')
    const [chats, setChats] = useState<Chat[] | null>(null)  
    const [deleteWarn, setDeleteWarn] = useState <{friendEmail: string, friendDel: boolean} | null> (null)
    const [typing, setTyping] = useState <string> ('')
    const [sendMessUser, setSendMessUser] = useState <string> ('')
    const [showPrivateKey, setShowPrivateKey] = useState <boolean> (false)


    const trueEmailRef = useRef(trueEmail)
    const allUsersRef = useRef(allUsers)

    const {} = useSocketChats(setSocketId, setChats, setTyping, setTrueEmail, sortChats, trueEmailRef)

    let showChats;
    let showChangePerm;
    let saveChangePermBtn;
    let shareMessage;
    let createGroupInter;

    if (createGroupChat) {
        createGroupInter = <CreateGroup allUsers={allUsers} setCreateGroupChat={setCreateGroupChat} trueEmail={trueEmail}/>
    } else {
        createGroupInter = <p onClick={() => setCreateGroupChat(true)}>Создать чат</p>
    }

    if (shareMess) {
        shareMessage = <div className={styles.shareMessage}>
            <p onClick={() => {
                setShareMess(null)
                localStorage.removeItem('shareMess')
            }}>X</p>
            <p>Переслать сообщение от {shareMess.per}</p>
        </div>
    }

    if (changePerm !== '' && changePerm !== basePerm) {
        saveChangePermBtn = <button 
            className={styles.saveButton}
            onClick={async() => {
                await fetch('http://localhost:4000/chats-controller/new/perm/mess', {
                    method: "PATCH",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ changePerm }),
                    credentials: 'include',
                })
                setBasePerm(changePerm)
            }}
        >
            Сохранить
        </button>
    }

    if (basePerm !== '') {
        showChangePerm = <div className={styles.permSettings}>
            <p>Кто может мне писать</p>
            <p>Сейчас: {basePerm}</p>
            <select 
                value={changePerm} 
                onChange={(event: ChangeEvent<HTMLSelectElement>) => setChangePerm(event.target.value)}
            >
                <option value='Все'>Все</option>
                <option value='Никто'>Никто</option>
                <option value='Только друзья'>Только друзья</option>
            </select>
            {saveChangePermBtn}
        </div>
    }

    const getChatsUser = async (prevEmail?: string) => {
        let resChats: any = []
        if (prevEmail) {
            const resultChats = await getChats()
            resChats = resultChats
        } else {
            const resultChats: any = await getChats()
            console.log(resultChats)
            if (resultChats.length !== 0) {
                const resultMyChats = resultChats.map((el: any) => {
                    const resultMess = decryptMess(el.messages, trueEmailRef.current)
                    const checkAllText = resultMess.every((element: any) => element.text === undefined)
                    if (checkAllText === true) {
                        return false
                    } else {
                        return {
                            ...el,
                            messages: resultMess,
                        }
                    }
                })
            resChats = resultMyChats.filter((el: any) => el !== false)
            console.log(resChats)
            } else {
                resChats = resultChats
            }
        }
        if (resChats.length !== 0) {
            const finalChats = resChats.map((el: Chat) => {
                const findUser = allUsersRef.current.find((element: UserInterface) => element.email === el.user)
                if (findUser) {
                    return {
                        ...el,
                        avatar: findUser.avatar
                    }
                } else {
                    return {
                        ...el,
                        avatar: el.avatar,
                    }
                }
            })
            const newChats = sortChats(finalChats)
            setChats(newChats)
        } else {
            setChats(resChats)
        }
    }

    const pinUnpinChat = async (user: string, pin: boolean) => {
        await fetch('http://localhost:4000/chats-controller/pin/chat', {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user, pin }),
            credentials: 'include',
        })
        if (chats) {
            const newChats = chats.map(el => {
                if (el.user === user) {
                    return {
                        ...el,
                        pin: pin,
                    }
                } else {
                    return el
                }
            })
            const resultNewChats = sortChats(newChats)
            setChats(resultNewChats)
        }
    }

    const changeNotifs = async (notifs: boolean, user: string) => {
        await fetch('http://localhost:4000/chats-controller/change/notifs', {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ notifs, user }),
            credentials: 'include',
        })
        if (chats !== null) {
            const newChats = chats.map(el => {
                if (el.user === user) {
                    return {
                        ...el,
                        notifs: notifs,
                    }
                } else {
                    return el
                }
            })
            setChats(newChats)
        }
    }
    
    if (chats !==  null) {
        if (chats.length === 0) {
            showChats = <div className={styles.noChats}>Чатов пока нет</div>
        } else {
            showChats = <ChatDisplay chats={chats} trueEmail={trueEmail} sendMessUser={sendMessUser} typing={typing} shareMess={shareMess} setChats={setChats} setShareMess={setShareMess} pinUnpinChat={pinUnpinChat} changeNotifs={changeNotifs} setDeleteWarn={setDeleteWarn}/>
        } 
    } else {
        showChats = <div className={styles.loading}>Загрузка...</div>
    }

    useEffect(() => {
        if (trueEmail !== '' && allUsers.length !== 0) {
            getChatsUser()
        }
    }, [trueEmail, allUsers])


    useEffect(() => {
        const getStorage = localStorage.getItem('shareMess')
        if (getStorage) {
            setShareMess(JSON.parse(getStorage))
        }
    }, [])


    useEffect(() => {
        trueEmailRef.current = trueEmail
    }, [trueEmail])

    useEffect(() => {
        allUsersRef.current = allUsers
    }, [allUsers])

    useEffect(() => {
        if (typing !== '') {
            setTimeout(() => {
                setTyping('')
            }, 1000);
        }
    }, [typing])

    const getPerm = async () => {
        const myPerm = await fetch(`http://localhost:4000/chats-controller/get/perm/mess`, {
            method: "GET",
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        })
        const resultPerm = await myPerm.text()
        setBasePerm(resultPerm)
        setChangePerm(resultPerm)
    }

    useEffect(() => {
        if (socketId !== '' && trueEmail !== '') {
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
            getPerm()
        }
    }, [socketId, trueEmail])

    useEffect(() => {
        getAllUsers(setAllUsers)
    }, [])

    useEffect(() => {
        console.log(deleteWarn)
    }, [deleteWarn])
    
    return (
        <div className={styles.container}>  
            <Call/>
            <div className={styles.header}>
                {shareMessage}
                {showChangePerm}
            </div>
            <h3 onClick={() => window.location.href='/bot'}>AI-Chat</h3>
            {chats ? <NameSearch allUsers={chats} type="chats" trueEmail={trueEmail}/> : null}
            {(showPrivateKey === true && secretKey) ? <div>
                <p onClick={() => setShowPrivateKey(false)}>X</p>
                <p>Отсканируйте QR код на мобильном устройстве для синхронизации сообщений</p>
                <QRCodeSVG value={secretKey} size={256}/>
            </div> : <p onClick={() => setShowPrivateKey(true)}>Синхронизация сообщений</p>}
            {showChats}
            {createGroupInter}
            {deleteWarn ? <div>
                <p>Вы уверены, что хотите удалить чат?</p>
                {deleteWarn.friendEmail.includes('@') ? <div>
                    <p>Также удалить для {deleteWarn.friendEmail}</p>
                <input type="checkbox" onChange={() => setDeleteWarn({friendEmail: deleteWarn.friendEmail, friendDel: !deleteWarn.friendDel})}/>
                </div> : null}
                <button onClick={async() => {
                    const friendEmail = deleteWarn.friendEmail
                    const friendDel = deleteWarn.friendDel
                    const deleteChat = await fetch('http://localhost:4000/chats-controller/delete/chat', {
                        method: "PATCH",
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ friendEmail, friendDel }),
                        credentials: 'include',
                    })
                    const resultDeleteChat = await deleteChat.text()
                    if (resultDeleteChat === 'OK' && chats) {
                        const resultChats = chats.filter(el => el.user !== friendEmail)
                        setChats(resultChats)
                        setDeleteWarn(null)
                    }
                }}>Удалить</button>
            </div> : null}
        </div>
    )
}

export default Chats