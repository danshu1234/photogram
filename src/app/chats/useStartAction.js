
'use client'

import { useEffect, useState } from "react"
import { io } from "socket.io-client";
import getUserChats from "../getChats";
import { getMyBanArr, getUserPermAndSubs, zeroMess, openChat, getUsersChat, getChatId, getUsers, getBanArr } from './actionStart'
import getMessages from './getMessages'

const useStartAction = (trueParamEmail, trueEmail, secretKey, setMyBanArr, setChatId, setUsersChat, setAdmin, setParticipantsChat, setMessages, setUserSubs, setMySubs, setPinMess, setUserPermMess, setUsersBan) => {

    useEffect(() => {
        if (trueParamEmail !== '' && trueEmail !== '' && secretKey !== '') {
            getMessages(trueParamEmail, setPinMess, setMessages, trueEmail)
            if (trueParamEmail.includes('@')) {
                getBanArr(trueParamEmail, setUsersBan)
            }
            getMyBanArr(setMyBanArr)
            getUserPermAndSubs(trueParamEmail, setMySubs, setUserSubs, setUserPermMess)
            zeroMess(trueParamEmail)
            openChat(trueParamEmail)
            getChatId(trueParamEmail, setChatId)
            getUsersChat(trueParamEmail, trueEmail, setUsersChat)
            getUsers(trueParamEmail, setParticipantsChat, setAdmin)
        }
    }, [trueParamEmail, trueEmail, secretKey])

    return {}

}

export default useStartAction