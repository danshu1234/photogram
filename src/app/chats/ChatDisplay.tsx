'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import './[email]/UserChat.css'
import Chat, { Message } from "../Chat";
import exitChat from "./[email]/LeaveChat";
import NameChat from "./NameChat";
import BanBtn from "./[email]/BanBtn";
import UserInterface from "../UserInterface";
import styles from './Chats.module.css';
import { MessageWithBonuce } from "./page";
import sendMess from "./[email]/sendMess";

interface ChatDisplayProps{
    chats: Chat[];
    trueEmail: string;
    sendMessUser: string;
    typing: string;
    shareMess: MessageWithBonuce | null;
    setChats: Function;
    setShareMess: Function;
    pinUnpinChat: Function;
    changeNotifs: Function;
    setDeleteWarn: Function;
}


const ChatDisplay: FC <ChatDisplayProps> = (props) => {


    return (
        <div>
            <div className={styles.chatsList}>
                <ul>
                    {props.chats.map((item, index) => {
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
                            if (item.user === props.trueEmail) {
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
                            if (props.sendMessUser !== item.user) {
                                if (props.typing !== item.user) {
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
                                        if (props.shareMess === null) {
                                            if (item.users.length < 3) {
                                                window.location.href=`/chats/${item.user}`
                                            } else {
                                                window.location.href=`/chats/${item.id}`
                                            }
                                        } else {
                                            await sendMess(props.shareMess.typeMess, props.shareMess.text, [], null, [], '', props.trueEmail, null, null, null, null, null, null, null, null, [], null, props.shareMess.origUser, null, null, null, item.users, undefined, undefined, undefined, undefined, props.shareMess.per, props.shareMess.origId, props.shareMess.origChatId)
                                            const newChats = props.chats.map(el => {
                                                if (el.user === item.user && props.shareMess !== null) {
                                                    return {
                                                        ...el,
                                                        messages: [...el.messages, {user: props.shareMess.user, text: props.shareMess.text, photos: [], date: props.shareMess.date, id: props.shareMess.id, ans: null, edit: false, typeMess: props.shareMess.typeMess, pin: false, controls: false, per: '', read: [], sending: false, reactions: [], emojies: false}]
                                                    }
                                                } else {
                                                    return el
                                                }
                                            })
                                            localStorage.removeItem('shareMess')
                                            props.setChats(newChats)
                                            props.setShareMess(null)
                                        }
                                    }}
                                >
                                    {chatName}
                                </h3>
                                <div className={styles.lastMessage}>
                                    {lastMessage.user === props.trueEmail && <span className={styles.youLabel}>Вы:</span>}
                                    {lastMess}
                                </div>
                            </div>
                            <div className={styles.chatActions}>
                                <p>{String(new Date(Number(item.messages[item.messages.length - 1].id)).getHours()).padStart(2, '0')}:{String(new Date(Number(item.messages[item.messages.length - 1].id)).getMinutes()).padStart(2, '0')}</p>
                                {item.pin === false ? 
                                    <button 
                                        className={styles.pinButton}
                                        onClick={() => props.pinUnpinChat(item.user, true)}
                                    >
                                        📌
                                    </button> : 
                                    <button 
                                        className={styles.pinButton}
                                        onClick={() => props.pinUnpinChat(item.user, false)}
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
                                        onClick={() => props.changeNotifs(false, item.user)}
                                        alt="Уведомления включены"
                                    /> : 
                                    <img 
                                        src='/images/1691892266_grizly-club-p-kartinki-znachok-zvuka-bez-fona-28.png' 
                                        className={styles.notifButton}
                                        onClick={() => props.changeNotifs(true, item.user)}
                                        alt="Уведомления выключены"
                                    />
                                }
                                {item.user.includes('@') ? <button onClick={async() => props.setDeleteWarn({friendEmail: item.user, friendDel: false})}>Удалить чат</button> : <button onClick={async() => {
                                    await exitChat(props.trueEmail, null, item.id, null, item.users, [])
                                    const newChats = props.chats.filter(el => el.id !== item.id)
                                    props.setChats(newChats)
                                }}>Выйти из чата</button>}
                            </div>
                        </li>
                    })}
                </ul>
            </div>
        </div>
    )
}

export default ChatDisplay