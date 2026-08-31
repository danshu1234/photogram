'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import './[email]/UserChat.css'
import { Message } from "../Chat";
import exitChat from "./[email]/LeaveChat";
import NameChat from "./NameChat";
import BanBtn from "./[email]/BanBtn";
import UserInterface from "../UserInterface";
import PinMessInter from "./PinMessInter";

interface PinProps{
    pinMess: PinMessInter | null;
    scrollToMessage: Function;
    setPinMess: Function;
}

const Pin: FC <PinProps> = (props) => {

    return (
        <div>
        {props.pinMess ? <div onClick={() => {
            if (props.pinMess) {
                props.scrollToMessage(props.pinMess.pinMessages[props.pinMess.messIndex].id)
                if (props.pinMess.pinMessages.length !== 1) {
                    if (props.pinMess.direction === 'up') {
                        if ((props.pinMess.messIndex) > (props.pinMess.pinMessages.length)) {
                            props.setPinMess({pinMessages: props.pinMess.pinMessages, messIndex: props.pinMess.messIndex + 1, direction: props.pinMess.direction})
                        } else if ((props.pinMess.messIndex) === (props.pinMess.pinMessages.length - 1)) {
                            props.setPinMess({pinMessages: props.pinMess.pinMessages, messIndex: props.pinMess.messIndex - 1, direction: 'down'})
                        }
                    } else if (props.pinMess.direction === 'down') {
                        if ((props.pinMess.messIndex) > 0) {
                            props.setPinMess({pinMessages: props.pinMess.pinMessages, messIndex: props.pinMess.messIndex - 1, direction: props.pinMess.direction})
                        } else if ((props.pinMess.messIndex) === 0) {
                            props.setPinMess({pinMessages: props.pinMess.pinMessages, messIndex: props.pinMess.messIndex + 1, direction: 'up'})
                        }
                    }
                }
            }
        }}>
            <p>{props.pinMess.pinMessages[props.pinMess.messIndex].text} </p><span>#{props.pinMess.messIndex + 1}</span>
        </div> : null}
        </div>
    )
}

export default Pin