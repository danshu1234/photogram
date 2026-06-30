'use client'

import { Message } from "@/app/Chat"
import { ChangeEvent, FC, useEffect, useRef, useState } from "react"

interface DeleteManyMessProps{
    trueParamEmail: string;
    deleteMess: string[];
    setDeleteMess: Function;
    messages: Message[] | null;
    setMessages: Function;
    participantsChat: string[] | null;
}

const DeleteManyMess: FC <DeleteManyMessProps> = (props) => {

    return (
        <div>
            <p onClick={(async(event: React.MouseEvent) => {
                event.stopPropagation()
                const trueParamEmail = props.trueParamEmail
                const messId = props.deleteMess
                props.setDeleteMess(null)
                console.log('Mess delete: ')
                console.log(messId) 
                const newMess = props.messages?.map(el => {
                    if (messId.includes(el.id)) {
                        return false
                    } else {
                        return el
                    }
                })
                const resultNewMess = newMess?.filter(el => el !== false)
                const messDelete = messId.map(el => {
                    const findDeleteMess = props.messages?.find(message => message.id === el)
                    return findDeleteMess
                })
                if (props.participantsChat) {
                    const unreadMess = props.participantsChat.map(el => {
                        let unreadCount: number = 0
                        for (let item of messDelete) {
                            const findParticip = item?.read.find(element => element.user === el)
                            if (findParticip) {
                                if (findParticip.read === false) {
                                    unreadCount = unreadCount + 1
                                }
                            }
                        }
                        return {
                            user: el,
                            unreadCount: unreadCount,
                        }
                    })
                    console.log('Mess: ')
                    console.log(resultNewMess)
                    props.setMessages(resultNewMess)
                    await fetch('http://localhost:4000/chats-controller/delete/mess', {
                        method: "PATCH",
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ trueParamEmail, messId, unreadMess }),
                        credentials: 'include',
                    })
                }
            })}>Удалить</p>
        </div>
    )
}

export default DeleteManyMess