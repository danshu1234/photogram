'use client'

import { ChangeEvent, FC, useState } from "react"

const Reg: FC = () => {

    const [newPassword, setNewPassword] = useState <string> ('')
    const [showStatus, setShowStatus] = useState <string> ('code')
    const [sendCode, setSendCode] = useState <boolean> (false)
    const [email, setEmail] = useState <string> ('')
    const [code, setCode] = useState <string> ('')

    let show;

    const codeSend = async () => {
        if (email !== '') {
            const send = await fetch(`http://localhost:4000/authorization-controller/send/enter/code/${email}`, {method: "POST"})
            const resultSendCode = await send.text()
            if (resultSendCode === 'OK') {
                setSendCode(true)
            } else if (resultSendCode === 'ERR') {
                alert('Такого аккаунта не существует')
            }
        }
    }

    const checkCode = async () => {
        if (code !== '') {
            const emailEnter = await fetch('http://localhost:4000/authorization-controller/email/enter', {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, code }),
                credentials: 'include',
            })
            const resultEmailEnter = await emailEnter.text()
            if (resultEmailEnter === 'OK') {
                setShowStatus('passChange')
            } 
        }
    }

    if (showStatus === 'code') {
        if (sendCode === false) {
            show = <div>
                <input placeholder="Email" onChange={((event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value))} value={email}/>
                <button onClick={codeSend}>Отправить код</button>
            </div>
        } else {
            show = <div>
                <input placeholder="Code" onChange={((event: ChangeEvent<HTMLInputElement>) => setCode(event.target.value))} value={code}/>
                <button onClick={checkCode}>Проверить код</button>
            </div>
        }
    } else {
        show = <div>
            <input placeholder="Пароль" onChange={((event: ChangeEvent<HTMLInputElement>) => setNewPassword(event.target.value))} value={newPassword}/>
            <button onClick={async() => {
                const changePass = await fetch('http://localhost:4000/authorization-controller/change/pass', {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ newPassword }),
                    credentials: 'include',
                })
                const resultChangePass = await changePass.json()
                if (resultChangePass.status) {
                    if (resultChangePass.status === 'OK') {
                        window.location.href = '/enter'
                    } else {
                        alert('Пароли не должны совпадать')
                    }
                } else {
                    alert(resultChangePass.message)
                }
            }}>Сменить пароль</button>
        </div>
    }

    return (
        <div>
            {show}
        </div>
    )
}

export default Reg