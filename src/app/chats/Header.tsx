'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import './[email]/UserChat.css'
import { Message } from "../Chat";
import exitChat from "./[email]/LeaveChat";
import NameChat from "./NameChat";
import BanBtn from "./[email]/BanBtn";
import UserInterface from "../UserInterface";

interface HeaderProps{
    trueParamEmail: string;
    trueEmail: string;
    onlineStatus: string;
    bonuceAction: boolean;
    participantsChat: string[] | null;
    setMessages: Function;
    succesSend: Function;
    messages: Message[] | null;
    myBanArr: string[] | null;
    setMyBanArr: Function;
    allUsers: UserInterface[];
    setEntrants: Function;
    setBonuceAction: Function;
}

const Header: FC <HeaderProps> = (props) => {

    let banBtn;
    let showUsers;

    if (props.trueEmail !== props.trueParamEmail) {
        if (Array.isArray(props.myBanArr)) {
            if (props.myBanArr.includes(props.trueParamEmail)) {
                banBtn = <BanBtn trueParamEmail={props.trueParamEmail} banStatus={false} myBanArr={props.myBanArr} setMyBanArr={props.setMyBanArr}/>
            } else {
                banBtn = <BanBtn trueParamEmail={props.trueParamEmail} banStatus={true} myBanArr={props.myBanArr} setMyBanArr={props.setMyBanArr}/>
            }
        }
    }

    if (props.participantsChat) {
        if (!props.trueParamEmail.includes('@') && props.allUsers.length !== 0) {
            showUsers = <p onClick={() => props.setEntrants(true)}>Участники</p>
        }
    }

    return (
        <div className="chat-header">
            <NameChat trueParamEmail={props.trueParamEmail} trueEmail={props.trueEmail}/>
            {(props.trueEmail !== props.trueParamEmail && props.trueParamEmail.includes('@')) ? <button onClick={() => window.open(`/call/${props.trueParamEmail}`, '_blank')}>Позвонить</button> : null}
            {(props.trueEmail !== props.trueParamEmail && props.trueParamEmail.includes('@')) ? <div className="online-status">
                <span className={`status-dot ${props.onlineStatus === 'Online' ? 'online' : 'offline'}`}></span>
                <span>{props.onlineStatus}</span>
            </div> : null}
            {props.bonuceAction === true ? <div className="chat-actions">
                {(props.participantsChat && !props.trueParamEmail.includes('@') && props.participantsChat.includes(props.trueEmail)) ? <p onClick={async() => {
                    if (props.participantsChat) {
                        exitChat(props.trueEmail, props.setMessages, props.trueParamEmail, props.succesSend, props.participantsChat, props.messages)
                    }
                }}>Выйти из чата</p> : null}
                {banBtn}
                {props.messages?.length !== 0 ? <button className="files-btn" onClick={() => window.location.href=`/files/${props.trueParamEmail}`}>Файлы чата</button> : null}
                {showUsers}
                <button className="close-actions-btn" onClick={() => props.setBonuceAction(false)}>✕</button>
            </div> : <button className="show-actions-btn" onClick={() => props.setBonuceAction(true)}>⋮</button>}
        </div>
    )
}

export default Header