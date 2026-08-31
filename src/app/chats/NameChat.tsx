'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import UserInterface from "../UserInterface"
import NameSearch from "../NameSearch";
import sendMess from "./[email]/sendMess";
import { Message, PhotoMess } from "@/app/Chat"
import { SendBtnProps } from "../SendBtn";

interface NameChatProps{
    trueParamEmail: string;
    trueEmail: string;
}

const NameChat: FC <NameChatProps> = (props) => {

    const [nameChat, setNameChat] = useState <string> ('')

    let chatName;

    if (props.trueParamEmail.includes('@')) {
        if (props.trueEmail === props.trueParamEmail) {
            chatName = <h3 className="chat-user-name">Избранное</h3>
        } else {
            chatName = <h3 className="chat-user-name" onClick={() => window.location.href=`/${props.trueParamEmail}`}>{props.trueParamEmail}</h3>
        }
    } else {
        chatName = <h3 className="chat-user-name">{nameChat}</h3>
    }

    const getNameChat = async () => {
        const chatName = await fetch(`http://localhost:4000/chats-controller/chat/name/${props.trueParamEmail}`)
        const resultChatName = await chatName.text()
        setNameChat(resultChatName)
    }

    useEffect(() => {
        if (props.trueParamEmail !== '') {
            if (!props.trueParamEmail.includes('@')) {
                getNameChat()
            }
        }
    }, [props.trueParamEmail])

    return (
        <div> 
            {chatName}
        </div>
    )
}

export default NameChat