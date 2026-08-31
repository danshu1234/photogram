'use client'

import { useEffect, useState } from "react"
import { io } from "socket.io-client";
import getUserChats from "../getChats";

const useSocket = (setTrueParamEmail, setTrueEmail, setMessages, decryptMess, zeroMess, setTyping) => {

    const [socketId, setSocketId] = useState ('')

    useEffect(() => {

        const socket = io('http://localhost:4000')

        socket.on('connect', () => {
            if (socket.id) {
                setSocketId(socket.id)
            }
        })

        socket.on('replyMessage', async(message) => {
            if (message.type === 'message') {
                setTrueParamEmail(prev => {
                    if ((!message.user.email.includes('@') && prev === message.user.email) || (message.user.email.includes('@') && prev === message.user.sender)) {
                        setTrueEmail((prevTrueEmail) => {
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

    return { socketId }

}

export default useSocket