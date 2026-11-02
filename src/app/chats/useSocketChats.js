
'use client'

import { useEffect, useState } from "react"
import { io } from "socket.io-client";
import getUserChats from "../getChats";
import decryptMess from "./decrpytMess";
import { getChatsUser } from "./page";

const useSocketChats = (setSocketId, setChats, setTyping, setTrueEmail, sortChats, trueEmailRef) => {

    const socket = io('http://localhost:4000')

    useEffect(() => {
        socket.on('connect', () => {
            if (socket.id) {
                setSocketId(socket.id)
            }
        })
        socket.on('replyMessage', async(message) => {
            console.log('HERE')
            if (message.type === 'message') {
                console.log('New message')
                console.log(message)
                const user = message.user
                setChats((prevChats) => {
                    console.log('Chats: ')
                    console.log(prevChats)
                    let findThisChat = ''
                    if (!user.email.includes('@')) {
                        findThisChat = prevChats.find((el) => el.user === user.email)
                    } else {
                        findThisChat = prevChats.find((el) => el.user === user.sender)
                    }
                    if (findThisChat !== undefined) {
                        console.log('Here')
                        const newChats = prevChats.map((el) => {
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
                        getChatsUser(trueEmailRef.current, setChats)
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
                setChats((prevChats) => {
                        const newChats = prevChats?.map((el) => {
                            if ((!message.user.email.includes('@') && el.user === message.user.email) || (message.user.email.includes('@') && el.user === message.user.sender)) {
                                const newMess = el.messages.map((element) => {
                                    if (message.id.includes(element.id)) {
                                        return false
                                    } else {
                                        return element
                                    }
                                })
                                const resultNewMess = newMess.filter((message) => message !== false)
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

    return {}

}

export default useSocketChats