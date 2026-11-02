'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import UserInterface from "../UserInterface"
import sendMess from "./[email]/sendMess";
import { Message, PhotoMess } from "@/app/Chat"
import Chat from "../Chat"

interface SearchChatProps{
    searchEmail: string;
    chats: Chat[] | null;
    setChats: Function;
    setSerachEmail: Function;
    allChats: Chat[] | null;
}

const SearchChat: FC <SearchChatProps> = (props) => {

    return (
        <div>
            <input placeholder="Поиск" onChange={((event: ChangeEvent<HTMLInputElement>) => props.setSerachEmail(event.target.value))}/>
            <button onClick={() => {
                if (props.searchEmail !== '') {
                    if (props.chats) {
                        const resultChats = props.chats.filter(el => el.user.includes(props.searchEmail))  
                        if (resultChats?.length !== 0) {
                            props.setChats(resultChats)
                        } 
                    } 
                } else {
                    props.setChats(props.allChats)
                }
            }}>Найти</button>
        </div>
    )
}

export default SearchChat