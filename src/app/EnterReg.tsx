'use client'

import { ChangeEvent, FC, useEffect, useState } from "react";
import styles from './EnterReg.module.css';
import nacl from 'tweetnacl'
import generateKeyPair from "./generateKeyPair";
import { QRCodeSVG } from "qrcode.react";
import { io } from "socket.io-client";

interface Props{
    status: string
}

const EnterReg: FC <Props> = (props) => {

    const socket = io('http://localhost:4000')

    const [socketId, setSocketId] = useState ('')
    
    const [show, setShow] = useState <string> ('')
    const [name, setName] = useState <string> ('')
    const [login, setLogin] = useState <string> ('')
    const [firstPass, setFirstPass] = useState <string> ('')
    const [secondPass, setSecondPass] = useState <string> ('')
    const [code, setCode] = useState <string> ('')
    let mainShow;

    useEffect(() => {
        localStorage.removeItem('photogram-enter')
        localStorage.removeItem('photogram-enter-refresh')
    }, [])

    useEffect(() => {
        socket.on('connect', () => {
            if (socket.id) {
                setSocketId(socket.id)
            }
        })

        socket.on('replyMessage', async(message: {type: string, tokens: {accessToken: string, refreshToken: string}}) => {
            if (message.type === 'tokenQr') {
                const accessToken = message.tokens.accessToken
                localStorage.setItem('photogram-enter-refresh', message.tokens.refreshToken)
                const saveToken = await fetch('http://localhost:4000/authorization-controller/save/token', {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ accessToken })
                })
                const resultSaveToken = await saveToken.text()
                if (resultSaveToken === 'OK') {
                    window.location.href='/home'
                }
            }
        })
    }, [])

    if (show === '') {
        mainShow = <div>
            {props.status === 'reg' ? <input placeholder="Name" onChange={(event: ChangeEvent<HTMLInputElement>) => setName(event.target.value)}/> : null}
            <input placeholder="Login" onChange={(event: ChangeEvent<HTMLInputElement>) => setLogin(event.target.value)} value={login}/>
            <input type="password" placeholder="Password" onChange={(event: ChangeEvent<HTMLInputElement>) => setFirstPass(event.target.value)}/>
            {props.status === 'reg' ? <input type="password" placeholder="Repeat the password" onChange={(event: ChangeEvent<HTMLInputElement>) => setSecondPass(event.target.value)}/> : null}
            {props.status === 'reg' ? <button onClick={async() => {
                if (firstPass !== '' && secondPass !== '' && name !== '' && login !== '') {
                    const checkDataAndSendCode = await fetch('http://localhost:4000/authorization-controller/send/code', {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ firstPass, secondPass, name, login })
                    })
                    if (checkDataAndSendCode.ok) {
                        const resultSendCode = await checkDataAndSendCode.text()
                        if (resultSendCode === 'OK') {
                            setShow(resultSendCode)
                        } else if (resultSendCode === 'LOG_OCCUPIED') {
                            alert('Этот логин уже занят')
                        } else if (resultSendCode === 'PASS_ERR') {
                            alert('Пароль должен содержать один из символов: !, #, №, $, %, &, ?, -, *, и строчную латинскую букву')
                        } else if (resultSendCode === 'SAME_PASS') {
                            alert('Пароли должны совпадать')
                        }
                    } else {
                        const err = await checkDataAndSendCode.json()
                        alert(err.message[0])
                    }
                }
            }}>Отправить код</button> : <button onClick={async() => {
                if (login !== '' && firstPass !== '') {
                    const password = firstPass
                    const enter = await fetch('http://localhost:4000/authorization-controller/enter', {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ login, password }),
                        credentials: 'include',
                    })
                    if (enter.ok) {
                        const resultEnter = await enter.json()
                        localStorage.setItem('photogram-enter-refresh', JSON.stringify(resultEnter.refreshToken))
                        window.location.href='/home'
                    } else {
                        alert('Неверный логин или пароль')
                    }
                } else {
                    alert('Введите логин и пароль')
                }
            }}>Войти</button>}
            {props.status === 'enter' ? <QRCodeSVG value={socketId} width={200} height={200}/> : null}
            {props.status === 'reg' ? <p>Уже есть аккаунт? <span style={{color: 'blue'}} onClick={() => window.location.href='/enter'}>Войти</span></p> : <div><p>Нет аккаунта?<span style={{color: 'blue'}} onClick={() => window.location.href='/reg'}> Зарегистрироваться</span></p><p style={{color: 'blue'}} onClick={() => window.location.href='/emailenter'}>Войти по Email</p></div>}
            <p onClick={() => window.location.href = 'http://localhost:4000/authorization-controller/google'}>Войти через Google</p>
        </div>
    } else {
        mainShow = <div>
            <h3>На указанный email был отправлен код подтверждения</h3>
            <input placeholder="Код" onChange={((event: ChangeEvent<HTMLInputElement>) => setCode(event.target.value))} value={code}/>
            <button onClick={async() => {
                if (code !== '') {
                    const keyPair = generateKeyPair()
                    const privateKey = keyPair.privateKey
                    const publicKey = keyPair.publicKey
                    const plat = 'desktop'
                    const reg = await fetch('http://localhost:4000/authorization-controller/reg/user', {
                        method: "POST",
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ firstPass, secondPass, name, login, code, publicKey, plat }),
                        credentials: 'include',
                    })
                    if (reg.ok) {
                        const resultReg = await reg.json()
                        localStorage.setItem('photogram-enter-refresh', JSON.stringify(resultReg.refreshToken))
                        localStorage.setItem(`${login}PrivateKey`, privateKey)
                        window.location.href = '/home' 
                    } else {
                        const resultReg = await reg.json()
                        alert(resultReg.message)
                    }
                } else {
                    console.log('Введите код')
                }
            }}>Регистрация</button>
        </div>
    }

    return (
        <div className={styles.container}>
            {mainShow}
        </div>
    )
}

export default EnterReg