'use client'

import { ChangeEvent, FC, useEffect, useRef, useState } from "react"
import Peer, { DataConnection, MediaConnection, PeerConnectOption } from 'peerjs';
import JSZip from "jszip";
import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';
import { QRCodeSVG } from "qrcode.react";
import { Wheel } from 'react-custom-roulette';
import useCounterStore from './useCounterStore'
import Link from 'next/link';
import * as XLSX from 'xlsx'
import { signIn } from 'next-auth/react'
import { useSession } from 'next-auth/react'
import { gql } from '@apollo/client'
import { useLazyQuery, useQuery } from '@apollo/client/react'

interface User{
    name: string;
    age: number;
    id: string;
}

interface UsersDisplayProps{
    users: User[];
    higlightUser: string;
    setHiglightUser: Function;
}

// const UsersDisplay: FC <UsersDisplayProps> = (props) => {
//     return (
//         <div>
//             <ul style={{listStyle: 'none'}}>
//                 {props.users.map((item, index) => {
//                     return <li key={index}>
//                         {props.higlightUser === item.id ? <div style={{width: 100, height: 100, backgroundColor: 'gray'}}>
//                             <p>{item.name}</p>
//                             <p>{item.age}</p>
//                         </div> : <div style={{width: 100, height: 100}} onClick={() => props.setHiglightUser(item.id)}>
//                             <p>{item.name}</p>
//                             <p>{item.age}</p>
//                         </div>} 
//                     </li>
//                 })}
//             </ul>
//         </div>
//     )
// }

const GET_USERS = gql`
    query {
        users {
            email
            name
        }
    }
`

const GET_USER = gql`
    query ($email: String!) {
        user (email: $email) {
            email
            name
            friends
            friendsUser {
                email
                name
                friends
            }
        }
    }
`

const TEST_REQUEST = gql`
    query {
        test
    }
`

const GET_USER_EMAIL = gql`
    query {
        email
    }
`

const Testing: FC = () => {

    const email: string = 'danya@gmail.com'

    const [user, setUser] = useState <{email: string, name: string} | null> (null)

    const [getAllUsers, { data: allUsers }] = useLazyQuery<{allUsers: {name: string, email: string}[]}>(GET_USERS)
    const [getUser] = useLazyQuery<{user: {name: string, email: string} | null}>(GET_USER, {
        fetchPolicy: 'no-cache',
    })
    const [testRequest, { data: token }] = useLazyQuery<{test: string}>(TEST_REQUEST)
    const { data: userEmail } = useQuery<{email: string}>(GET_USER_EMAIL)

    const getUserData = async () => {
        const result = await getUser({
            variables: {email},
        });
        if (result.data) {
            const resultUser = result.data.user
            console.log(resultUser)
        }
    }

    useEffect(() => {
        if (token) {
            console.log(token.test)
        }
    }, [token])

    useEffect(() => {
        console.log(`Email: ${userEmail?.email}`)
    }, [userEmail])

    useEffect(() => {
        console.log('User: ')
        console.log(user)
    }, [user])

    useEffect(() => {
        console.log(allUsers)
    }, [allUsers])

    const { data: session } = useSession()

    const [authStatus, setAuthStatus] = useState <boolean | null> (null)
    const [passAndLogin, setPassAndLogin] = useState <{login: string, password: string}> ({login: '', password: ''})

    let show;

    if (authStatus !== null) {
        if (authStatus === true) {
            show = <div>
                <button onClick={async() => {
                    const name: string = 'Danya'
                    const country: string = 'Russia'
                    const userName = await fetch(`http://localhost:3000/api/${name}/${country}`, {method: "GET"})
                    const resultUserName = await userName.text()
                    console.log(resultUserName)
                }}>Test</button>
                <button onClick={async() => {
                    const user = await fetch(`http://localhost:3000/api/delete/random/user`, {method: "DELETE"})
                    const resultUser = await user.text()
                    console.log(resultUser)
                }}>Get user</button>
                <button onClick={async() => {
                    const name = await fetch('http://localhost:3000/api/get/name', {
                        method: "GET",
                        credentials: 'include',
                    })
                    const resultName = await name.text()
                    console.log(resultName)
                }}>Get name</button>
                <button onClick={() => {
                    console.log(session?.user)
                }}>Get data</button>
            </div>
        } else {
            show = <div>
                <input placeholder="Login" onChange={((event: ChangeEvent<HTMLInputElement>) => setPassAndLogin({login: event.target.value, password: passAndLogin.password}))}/>
                <input placeholder="Password" onChange={((event: ChangeEvent<HTMLInputElement>) => setPassAndLogin({login: passAndLogin.login, password: event.target.value}))}/>
                <button onClick={async() => {
                    const login = passAndLogin.login
                    const password = passAndLogin.password
                    const resultEnter = await signIn('credentials', {
                        login,
                        password,
                        redirect: false,
                    })
                    if (!resultEnter?.ok) {
                        console.log('Неверный логин или пароль')
                    } else {
                        setAuthStatus(true)
                    }
                }}>Enter</button>
                <button onClick={() => signIn('google', {callbackUrl: '/testing'})}>Войти через Google</button>
            </div>
        }
    } else {
        show = <p>Загрузка...</p>
    }

    useEffect(() => {
        const checkToken = async () => {
            const tokenCheck = await fetch('http://localhost:3000/api/check/token', {
                method: "GET",
                credentials: 'include',
            })
            const resultTokenCheck = await tokenCheck.text()
            if (resultTokenCheck === 'OK') {
                setAuthStatus(true)
            } else {
                setAuthStatus(false)
            }
        }
        checkToken()
    }, [])

    // const [base, setBase] = useState <string> ('PostgreSQL')
    // const [age, setAge] = useState <string> ('')
    // const [sign, setSign] = useState <string> ('>')
    // const [higlightUser, setHiglightUser] = useState <string> ('')
    // const [users, setUsers] = useState <{usersMongo: User[], usersPostgre: User[]} | null> (null)

    // const moveUser = async (type: string) => {
    //     await fetch('http://localhost:4000/testing-users/move/user', {
    //         method: "POST",
    //         headers: {
    //             'Content-Type': 'application/json',
    //         },
    //         body: JSON.stringify({ higlightUser, type })
    //     })
    // }

    // const moveAllUsers = async (type: string) => {
    //     await fetch('http://localhost:4000/testing-users/move/all/users', {
    //         method: "POST",
    //         headers: {
    //             'Content-Type': 'application/json',
    //         },
    //         body: JSON.stringify({ type })
    //     })
    // }

    // const exportUsers = (data: User[]) => {
    //     const worksheet = XLSX.utils.json_to_sheet(data);
    //     const workbook = XLSX.utils.book_new();
    //     XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        
    //     XLSX.writeFile(workbook, 'data.xlsx');
    // }

    // useEffect(() => {
    //     const getUsers = async () => {
    //         const usersMongoAndPostgre = await fetch('http://localhost:4000/testing-users/get/users')
    //         const resultUsersMongoAndPostgre = await usersMongoAndPostgre.json()
    //         setUsers(resultUsersMongoAndPostgre)
    //     }
    //     getUsers()
    // }, [])

    return (
        <div>
            {/* {users ? <div>
                <h3>Mongo users</h3>
                <UsersDisplay users={users.usersMongo} higlightUser={higlightUser} setHiglightUser={setHiglightUser}/>
                <button onClick={async() => {
                    const findUser = users.usersPostgre.find(el => el.id === higlightUser)
                    if (findUser) {
                        const newMongoUsers = [...users.usersMongo, findUser]
                        const newPostgreUsers = users.usersPostgre.filter(el => el.id !== higlightUser)
                        setUsers({usersMongo: newMongoUsers, usersPostgre: newPostgreUsers})
                        setHiglightUser('')
                        const type = 'postgreToMongo'
                        moveUser(type)
                    }
                }}>←</button><br/>
                <button onClick={() => {
                    const findUser = users.usersMongo.find(el => el.id === higlightUser)
                    if (findUser) {
                        const newMongoUsers = users.usersMongo.filter(el => el.id !== higlightUser) 
                        const newPostgreUsers = [...users.usersPostgre, findUser]
                        setUsers({usersMongo: newMongoUsers, usersPostgre: newPostgreUsers})
                        setHiglightUser('')
                        const type = 'mongoToPostgre'
                        moveUser(type)
                    }
                }}>→</button><br/>
                <button onClick={async() => {
                    const newMongoUsers = [...users.usersMongo, ...users.usersPostgre]
                    const newPostgreUsers: User[] = []
                    setUsers({usersMongo: newMongoUsers, usersPostgre: newPostgreUsers})
                    moveAllUsers('postgreToMongo')
                }}>←←</button><br/>
                <button onClick={() => {
                    const newPostgreUsers = [...users.usersPostgre, ...users.usersMongo]
                    const newMongoUsers: User[] = []
                    setUsers({usersMongo: newMongoUsers, usersPostgre: newPostgreUsers})
                    moveAllUsers('mongoToPostgre')
                }}>→→</button>
                <button onClick={async() => {
                    const distribUsers = await fetch('http://localhost:4000/testing-users/distribute/users', {method: "POST"})
                    const resultDistribUsers = await distribUsers.json()
                    setUsers(resultDistribUsers)
                }}>Distribute random</button>
                <button onClick={async() => {
                    await fetch('http://localhost:4000/testing-users/users/reverse', {method: "POST"})
                    setUsers({usersMongo: users.usersPostgre, usersPostgre: users.usersMongo})
                }}>Reverse users</button>
                <div style={{marginLeft: 300}}>
                    <h3>Postgre users</h3>
                    <UsersDisplay users={users.usersPostgre} higlightUser={higlightUser} setHiglightUser={setHiglightUser}/>
                </div>
                <select 
                    value={sign} 
                    onChange={(event: ChangeEvent<HTMLSelectElement>) => setSign(event.target.value)}
                >
                    <option value='>'>{'>'}</option>
                    <option value='<'>{'<'}</option>
                </select>
                <input placeholder="Age" onChange={((event: ChangeEvent<HTMLInputElement>) => setAge(event.target.value))}/>
                <select 
                    value={base} 
                    onChange={(event: ChangeEvent<HTMLSelectElement>) => setBase(event.target.value)}
                >
                    <option value='PostgreSQL'>PostgreSQL</option>
                    <option value='MongoDB'>MongoDB</option>
                </select>
                <button onClick={async() => {
                    if (age !== '') {
                        if (!isNaN(Number(age))) {
                            const conditionSend = await fetch('http://localhost:4000/testing-users/condition/send', {
                                method: "POST",
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                            body: JSON.stringify({ age, sign, base })
                            })
                            const resultConditionSend = await conditionSend.json()
                            setUsers(resultConditionSend)
                        } else {
                            console.log('Пожалуйста, введите корректное число')
                        }
                    } else {
                        console.log('Ввкдите число')
                    }
                }}>Send</button>
                <button onClick={async() => {
                    const splitGender = await fetch('http://localhost:4000/testing-users/split/gender', {method: "POST"})
                    const resultSplitGender = await splitGender.json()
                    setUsers(resultSplitGender)
                }}>Split by gender</button>
                <button onClick={() => exportUsers(users.usersMongo)}>Export users from MongoDB</button>
                <button onClick={() => exportUsers(users.usersPostgre)}>Export users from PostgreSQL</button>
                <button onClick={() => exportUsers([...users.usersMongo, ...users.usersPostgre])}>Export all users</button>
            </div> : null} */}

            {show}

            <button onClick={() => getAllUsers()}>Get all users</button>
            <button onClick={() => getUserData()}>Get user</button>
            <button onClick={() => testRequest()}>Test</button>
        </div>
    )
}

export default Testing

