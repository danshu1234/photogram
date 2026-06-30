'use client'

import { ChangeEvent, FC, useEffect, useRef, useState } from "react"
import useGetEmail from "../useGetEmail"
import Chat from "../Chat"
import { io } from "socket.io-client";
import Message from "../../../server-for-photogram/src/Message";
import UserInterface from "../UserInterface"
import useCheckReg from "../CheckReg";
import getUserChats from "../getChats";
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

interface MessageWithBonuce extends Message{
    origUser: string;
    origId: string;
    origChatId: string;
}

const Chats: FC = () => {
    const socket = io('http://localhost:4000')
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
    const [sendMess, setSendMess] = useState <string> ('')
    const [showPrivateKey, setShowPrivateKey] = useState <boolean> (false)

    const trueEmailRef = useRef(trueEmail)
    const allUsersRef = useRef(allUsers)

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

    const sortChats = (finalChats: Chat[]) => {
        let myResultChats = []
        const pinnedChats = finalChats.filter((el: Chat) => el.pin === true)
        myResultChats = [...pinnedChats]
        const unpinnedChats = finalChats.filter((el: Chat) => el.pin === false)
        unpinnedChats.sort((a: Chat, b: Chat) => b.messCount - a.messCount)
        myResultChats = [...myResultChats, ...unpinnedChats]
        return myResultChats
    }

    const getChats = async (prevEmail?: string) => {
        let resChats = []
        if (prevEmail) {
            const chats = await fetch('http://localhost:4000/chats-controller/get/chats', {
                method: "GET",
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            })
            const resultChats = await chats.json()
            resChats = resultChats
        } else {
            const chats = await fetch('http://localhost:4000/chats-controller/get/chats', {
                method: "GET",
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            })
            const resultChats = await chats.json()  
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
            showChats = <div className={styles.chatsList}>
                <ul>
                    {chats.map((item, index) => {
                        let lastMess;
                        let showOnline;
                        let chatName;
                        let avatar;
                        const lastMessage = item.messages[item.messages.length - 1];

                        if ('name' in item) {
                            if (item.avatar !== '') {
                                avatar = <img src={item.avatar} width={40} height={40}/>
                            } else {
                                avatar = item.name?.charAt(0).toUpperCase()
                            }
                        } else {
                            avatar = item.user.charAt(0).toUpperCase()
                        }

                        if ('name' in item) {
                            chatName = item.name
                        } else {
                            if (item.user === trueEmail) {
                                chatName = 'Избранное'
                            } else {
                                chatName = item.user
                            }
                        }

                        if (item.onlineStatus.status === 'Online') {
                            if (item.onlineStatus.plat === 'desktop') {
                                showOnline = <img src='/images/shape.png' width={20} height={20}/>
                            } else {
                                showOnline = <img src='/images/free-icon-iphone-16000799.png' width={20} height={20}/>
                            }
                        }

                        if (!localStorage.getItem(item.user)) {
                            if (sendMess !== item.user) {
                                if (typing !== item.user) {
                                    if (lastMessage.typeMess === 'text') {
                                        if (lastMessage.text === '') {
                                            lastMess = <span>Фото</span>
                                        } else {
                                            if (lastMessage.text.length < 50) {
                                                lastMess = <span>{lastMessage.text}</span>
                                            } else {
                                                lastMess = <span>{lastMessage.text.slice(0, 50)}...</span>
                                            }
                                        }
                                    } else if (lastMessage.typeMess === 'voice') {
                                        lastMess = <span>Голосовое сообщение</span>
                                    } else if (lastMessage.typeMess === 'gif') {
                                        lastMess = <span>GIF</span>
                                    } else if (lastMessage.typeMess === 'post') {
                                        lastMess = <span>Пост</span>
                                    } else if (lastMessage.typeMess === 'video') {
                                        lastMess = <span>Видео</span>
                                    } else if (lastMessage.typeMess === 'file') {
                                        lastMess = <span>Файл</span>
                                    } else if (lastMessage.typeMess === 'vote') {
                                        lastMess = <span>Опрос</span>
                                    } else if (lastMessage.typeMess === 'geopos') {
                                        lastMess = <span>Геолокация</span>
                                    } else {
                                        lastMess = <span>Звонок</span>
                                    }
                                } else {
                                    lastMess = <span>Печатает...</span>
                                }
                            } else {
                                lastMess = <span>Отправка сообщения...</span>
                            }
                        } else {
                            lastMess = <span>[Черновик]</span>
                        }
                        
                        return <li key={index} className={`${styles.chatItem}`}>
                            <div>
                                {item.avatar === '' ? 
                                    <div className={styles.avatarPlaceholder}>{avatar}</div> : 
                                    <img src={item.avatar} className={styles.avatar} alt={item.user}/>
                                }
                                {showOnline}
                            </div>
                            <div className={styles.chatContent}>
                                <h3 
                                    className={styles.userName}
                                    onClick={async() => {
                                        if (shareMess === null) {
                                            if (item.users.length < 3) {
                                                window.location.href=`/chats/${item.user}`
                                            } else {
                                                window.location.href=`/chats/${item.id}`
                                            }
                                        } else {
                                            let formData = new FormData()
                                            if (shareMess.typeMess !== 'gif') {
                                                let resultPrivateKey: string = ''
                                                const privateKey = localStorage.getItem(`${trueEmail}PrivateKey`)
                                                if (privateKey) {
                                                    resultPrivateKey = privateKey
                                                }
                                                const decodePrivateKey = decodeBase64(resultPrivateKey)
                                                const encoder = new TextEncoder()
                                                const messageBytes = encoder.encode(shareMess.text)
                                                const usersChat = item.users
                                                const publicKeys = await fetch('http://localhost:4000/chats-controller/public/keys', {
                                                    method: "POST",
                                                    headers: {
                                                        'Content-Type': 'application/json',
                                                    }, 
                                                    body: JSON.stringify({ usersChat }),
                                                    credentials: 'include',
                                                })
                                                const resultPublicKeys = await publicKeys.json()
                                                console.log('Keys: ')
                                                console.log(resultPublicKeys)
                                                const myPublicKeys = resultPublicKeys.find((el: any) => el.user === trueEmail)
                                                const testKeyPair = nacl.box.keyPair()
                                                let encPublicKey: string = ''
                                                for (let myPublicKey of myPublicKeys.publicKeys) {
                                                    const message = new TextEncoder().encode("test")
                                                    const testNonce = nacl.randomBytes(nacl.box.nonceLength) 
                                                    const encrypted = nacl.box(
                                                        message,
                                                        testNonce,
                                                        testKeyPair.publicKey,
                                                        decodePrivateKey,
                                                    )
                                                    const decodeMyPublicKey = decodeBase64(myPublicKey)
                                                    const decrypted = nacl.box.open(
                                                        encrypted,
                                                        testNonce,
                                                        decodeMyPublicKey,
                                                        testKeyPair.secretKey,
                                                    )
                                                    if (decrypted) {
                                                        encPublicKey = myPublicKey
                                                        break
                                                    }
                                                }
                                                const resultText = resultPublicKeys.map((el: any) => {
                                                    const resultUserText = encryptMess(el.publicKeys, messageBytes, decodePrivateKey, encPublicKey)
                                                    return {
                                                        user: el.user,
                                                        message: resultUserText,
                                                    }
                                                })
                                                const { formattedDate, messId } = getMessIdAndDate()
                                                formData = buildFormData([], null, shareMess.user, [], resultText, formattedDate, shareMess.typeMess, messId, item.user, null, '', undefined, undefined)
                                            } else {
                                                const { formattedDate, messId } = getMessIdAndDate()
                                                formData = buildFormData([], null, shareMess.user, [], shareMess.text, formattedDate, shareMess.typeMess, messId, item.user, null, '', undefined, undefined)
                                            }
                                            formData.set('per', shareMess.user)
                                            formData.append('origUser', shareMess.origUser)
                                            formData.append('origId', shareMess.origId)
                                            formData.append('origChatId', shareMess.origChatId)
                                            const newChats = chats.map(el => {
                                                if (el.user === item.user) {
                                                    return {
                                                        ...el,
                                                        messages: [...el.messages, {user: shareMess.user, text: shareMess.text, photos: [], date: shareMess.date, id: shareMess.id, ans: null, edit: false, typeMess: shareMess.typeMess, pin: false, controls: false, per: '', read: [], sending: false, reactions: [], emojies: false}]
                                                    }
                                                } else {
                                                    return el
                                                }
                                                })
                                            setSendMess(item.user)
                                            setChats(newChats)
                                            setShareMess(null)
                                            const sendMess = await fetch('http://localhost:4000/chats-controller/new/mess', {
                                                method: "PATCH",
                                                body: formData,
                                                credentials: 'include',
                                            })
                                            const resultSendMess = await sendMess.json()
                                            if (resultSendMess.status === 'OK') {
                                                localStorage.removeItem('shareMess')
                                                setSendMess('')
                                            } else {
                                                alert('Превышен допустимый объем файлов')
                                            }
                                        }
                                    }}
                                >
                                    {chatName}
                                </h3>
                                <div className={styles.lastMessage}>
                                    {lastMessage.user === trueEmail && <span className={styles.youLabel}>Вы:</span>}
                                    {lastMess}
                                </div>
                            </div>
                            <div className={styles.chatActions}>
                                {item.pin === false ? 
                                    <button 
                                        className={styles.pinButton}
                                        onClick={() => pinUnpinChat(item.user, true)}
                                    >
                                        📌
                                    </button> : 
                                    <button 
                                        className={styles.pinButton}
                                        onClick={() => pinUnpinChat(item.user, false)}
                                    >
                                        ❌
                                    </button>
                                }
                                {item.messCount !== 0 && 
                                    <span className={styles.messageCount}>
                                        {item.messCount}
                                    </span>
                                }
                                {item.notifs === true ? 
                                    <img 
                                        src='/images/1191931.png' 
                                        className={styles.notifButton}
                                        onClick={() => changeNotifs(false, item.user)}
                                        alt="Уведомления включены"
                                    /> : 
                                    <img 
                                        src='/images/1691892266_grizly-club-p-kartinki-znachok-zvuka-bez-fona-28.png' 
                                        className={styles.notifButton}
                                        onClick={() => changeNotifs(true, item.user)}
                                        alt="Уведомления выключены"
                                    />
                                }
                                {item.user.includes('@') ? <button onClick={async() => setDeleteWarn({friendEmail: item.user, friendDel: false})}>Удалить чат</button> : <button onClick={async() => {
                                    await exitChat(trueEmail, null, item.id, null, item.users, [])
                                    const newChats = chats.filter(el => el.id !== item.id)
                                    setChats(newChats)
                                }}>Выйти из чата</button>}
                            </div>
                        </li>
                    })}
                </ul>
            </div>
        }
    } else {
        showChats = <div className={styles.loading}>Загрузка...</div>
    }

    useEffect(() => {
        if (trueEmail !== '' && allUsers.length !== 0) {
            getChats()
        }
    }, [trueEmail, allUsers])

    useEffect(() => {
        socket.on('connect', () => {
            if (socket.id) {
                setSocketId(socket.id)
            }
        })

        socket.on('replyMessage', async(message: any) => {
            console.log('HERE')
            if (message.type === 'message') {
                console.log('New message')
                console.log(message)
                const user = message.user
                setChats((prevChats: any) => {
                    console.log('Chats: ')
                    console.log(prevChats)
                    let findThisChat: any = ''
                    if (!user.email.includes('@')) {
                        findThisChat = prevChats.find((el: Chat) => el.user === user.email)
                    } else {
                        findThisChat = prevChats.find((el: Chat) => el.user === user.sender)
                    }
                    if (findThisChat !== undefined) {
                        console.log('Here')
                        const newChats = prevChats.map((el: any) => {
                            if ((!user.email.includes('@') && el.user === user.email) || (user.email.includes('@') && el.user === user.sender)) {
                                const newMess = decryptMess([...el.messages, {user: message.user.name, text: message.text, id: message.id, photos: message.photos, date: message.date, typeMess: message.typeMess, ans: message.ans, controls: false, per: '', pin: false, read: false}], trueEmailRef.current)
                                return {
                                    ...el,
                                    messages: newMess,
                                    messCount: el.messCount + 1
                                }
                            } else {
                                return el
                            }
                        })
                        console.log('New chats: ')
                        console.log(newChats)
                        if (newChats) {
                            const resultChats = sortChats(newChats)
                            console.log('Result chats: ')
                            console.log(resultChats)
                            return resultChats
                        } else {
                            return prevChats
                        }
                    } else {
                        getChats()
                        return prevChats
                    }
                })
                if (document.visibilityState !== 'visible') {
                    getUserChats('', user)
                }
            } else if (message.type === 'onlineStatus') {
                const userEmail = message.user
                await fetch('http://localhost:4000/users-controller/give/online/status', {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ userEmail })
                })
            } else if (message.type === 'delete') {
                console.log('Delete a message')
                console.log(message)
                setChats((prevChats: any) => {
                        const newChats = prevChats?.map((el: any) => {
                            if ((!message.user.email.includes('@') && el.user === message.user.email) || (message.user.email.includes('@') && el.user === message.user.sender)) {
                                const newMess = el.messages.map((element: any) => {
                                    if (message.id.includes(element.id)) {
                                        return false
                                    } else {
                                        return element
                                    }
                                })
                                const resultNewMess = newMess.filter((message: any) => message !== false)
                                console.log('Prev mess: ')
                                console.log(prevChats.messages)
                                console.log('New mess: ')
                                console.log(resultNewMess)
                                return {
                                    ...el,
                                    messages: resultNewMess,
                                    messCount: message.readStatus,
                                }
                            } else {
                                return el
                            }
                        })
                        if (prevChats && newChats) {
                            const resultChats = sortChats(newChats)
                            return resultChats.filter(el => el.messages.length !== 0)
                        } else {
                            return prevChats
                        }
                    })
                } else if (message.type === 'typing') {
                    setTyping(message.user)
                } else if (message.type === 'editMess') {
                    setTrueEmail(prevTrueEmail => {
                        setChats(prevChats => {
                            if (prevChats) {
                                const newChats = prevChats.map(el => {
                                    if ((!message.user.email.includes('@') && el.user === message.user.email) || (message.user.email.includes('@') && el.user === message.user.sender)) {
                                        const newMess = el.messages.map(element => {
                                            if (element.id === message.mess) {
                                                return {
                                                    ...element,
                                                    text: message.text,
                                                }
                                            } else {
                                                return element
                                            }
                                        })
                                        console.log('New messages: ')
                                        console.log(newMess)
                                        const resultNewMess = decryptMess(newMess, prevTrueEmail)
                                        return {
                                            ...el,
                                            messages: resultNewMess,
                                        }
                                    } else {
                                        return el
                                    }
                                })
                                return newChats
                            } else {
                                return prevChats
                            }
                        })
                        return prevTrueEmail
                    })
                }
            })
        }, [])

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
        const getAllUsers = async () => {
            const allUsers = await fetch('http://localhost:4000/users-controller/get/all/users')
            const resultUsers = await allUsers.json()
            setAllUsers(resultUsers)
        }
        getAllUsers()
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