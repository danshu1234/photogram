'use client'

import { ChangeEvent, FC, RefObject, useEffect, useRef, useState } from "react"
import UserInterface from "../UserInterface"
import NameSearch from "../NameSearch";
import sendMess from "./[email]/sendMess";
import { Message, PhotoMess } from "@/app/Chat"
import { SendBtnProps } from "../SendBtn";

interface PressKeyProps extends SendBtnProps{
    deleteMess: string[] | null;
    setDeleteMess: Function;
    sendFiles: Function;
}

const PressKey: FC <PressKeyProps> = (props) => {

    useEffect(() => {
        const handleGlobalKeyPress = (event: any) => {
          if (event.key === 'Enter') {
            props.setVideoFile((prev: any) => {
                if (prev) {
                    sendMess('video', props.inputMess, props.imageBase64, props.videoFile, props.messages, props.editMess, props.trueEmail, props.setMessages, props.answMess, props.setAnswMess, props.setImageBase64, props.setVideoFile, props.setInputMess, props.setOverStatus, props.setFiles, props.files, props.succesSend, props.trueParamEmail, props.backUpMess, props.setEditMess, props.setProcessSendMess, props.usersChat)
                    return prev
                } else {
                    props.setFiles((prevFiles: any) => {
                        if (prevFiles.length !== 0) {
                            props.sendFiles()
                            return prevFiles
                        } else {
                            sendMess('text', props.inputMess, props.imageBase64, props.videoFile, props.messages, props.editMess, props.trueEmail, props.setMessages, props.answMess, props.setAnswMess, props.setImageBase64, props.setVideoFile, props.setInputMess, props.setOverStatus, props.setFiles, props.files, props.succesSend, props.trueParamEmail, props.backUpMess, props.setEditMess, props.setProcessSendMess, props.usersChat)
                            return prevFiles
                        }
                    })
                    return prev
                }
            })
          } else if (event.key === 'Delete') {
            if (props.deleteMess === null) {
                props.setDeleteMess([])
            }
          }
        };   

        document.addEventListener('keydown', handleGlobalKeyPress);     
        
        return () => {
          document.removeEventListener('keydown', handleGlobalKeyPress);
        };
    })

    return (
        <div> 
            
        </div>
    )
}

export default PressKey