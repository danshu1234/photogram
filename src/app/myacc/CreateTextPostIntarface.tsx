'use client'

import { QRCodeSVG } from "qrcode.react";
import { ChangeEvent, FC, use, useEffect, useState } from "react";
import { RingLoader } from "react-spinners";
import getDate from "../getDate";
import Photo from "../PhotoInterface";

interface CreateTextPostInterfaceProps{
    setCreateTextPost: Function;
    textPostInfo: {header: string, text: string};
    myTextPosts: Photo[] | null;
    setMyTextPosts: Function;
    setTextPostInfo: Function;
}

const CreateTextPostInterface: FC <CreateTextPostInterfaceProps> = (props) => {

    return (
        <div> 
            <p onClick={() => props.setCreateTextPost(false)}>X</p>
            <input placeholder="Заголовок поста" onChange={((event: ChangeEvent<HTMLInputElement>) => props.setTextPostInfo({header: event.target.value, text: props.textPostInfo.text}))}/>
            <textarea placeholder="Напишите что-нибудь..." onChange={((event: ChangeEvent<HTMLTextAreaElement>) => props.setTextPostInfo({header: props.textPostInfo.header, text: event.target.value}))}/>
            <button onClick={async() => {
                const header: string = props.textPostInfo.header
                const text: string = props.textPostInfo.text
                const date = getDate()
                const id: string = Date.now().toString()
                const createNewTextPost = await fetch('http://localhost:4000/photos/create/text/post', {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ header, text, date, id }),
                    credentials: 'include',
                })
                const resultCreateNewTextPost = await createNewTextPost.json()
                if (props.myTextPosts) {
                    props.setMyTextPosts([resultCreateNewTextPost, ...props.myTextPosts])
                }
                props.setTextPostInfo({header: '', text: ''})
                props.setCreateTextPost(false)
            }}>Опубликовать</button>
        </div>
    );
}

export default CreateTextPostInterface