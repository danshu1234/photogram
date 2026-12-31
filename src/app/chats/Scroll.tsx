'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import UserInterface from "../UserInterface"
import sendMess from "./[email]/sendMess";
import { Message, PhotoMess } from "@/app/Chat"

interface ScrollProps{
    messages: Message[] | null; 
    scrollRef: RefObject<HTMLDivElement | null>;
    isButtonDown: boolean;
    scrollToMessage: Function;
}

const Scroll: FC <ScrollProps> = (props) => {

    const scrollDown = () => {
        if (props.scrollRef.current) {
            props.scrollRef.current.scrollTop = props.scrollRef.current.scrollHeight
        }
    }

    const [isScrollDown, setIsScrollDown] = useState <boolean> (false)

    useEffect(() => {
        if (props.messages) {
            if (!isScrollDown) {
                const messScrollId = localStorage.getItem('messScrollId')
                if (messScrollId) {
                    props.scrollToMessage(messScrollId)
                    localStorage.removeItem('messScrollId')
                } else {
                    scrollDown()
                    setIsScrollDown(true)
                }
            }
        }
    }, [props.messages])

    return (
        <div> 
            {props.isButtonDown ? <img src='/images/chevron_5469662.png' width={50} height={50} onClick={scrollDown}/> : null}
        </div>
    )
}

export default Scroll