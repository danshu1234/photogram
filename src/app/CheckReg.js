'use client'

import { useEffect, useState } from "react"

const useCheckReg = () => {

    const [isCheck, setIsCheck] = useState (false)

    useEffect(() => {
            const checkToken = async () => {
                const tokenCheck = await fetch(`http://localhost:4000/users-controller/check/token`, {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                })
                if (!tokenCheck.ok) {
                    const refreshToken = localStorage.getItem('photogram-enter-refresh')
                    if (refreshToken) {
                        const getNewAccessToken = await fetch('http://localhost:4000/authorization-controller/get/new/token', {
                            method: "PATCH",
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ refreshToken }),
                            credentials: 'include',
                        })
                        if (getNewAccessToken.ok) {
                            const resultNewAccessToken = await getNewAccessToken.json()
                            localStorage.setItem('photogram-enter-refresh', JSON.stringify(resultNewAccessToken.refreshToken))
                            setIsCheck(true)
                            window.location.reload()
                        } else {
                            localStorage.removeItem('photogram-enter-refresh')
                            window.location.href = '/enter'
                        }
                    } else {
                        window.location.href = '/enter'
                    }
                } else {
                    setIsCheck(true)
                }
            }

            const checkBanUser = async () => {
                const userBanCheck = await fetch('http://localhost:4000/authorization-controller/check/ban/user', {
                    method: "POST",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                })
                const resultUserBanCheck = await userBanCheck.text()
                if (resultUserBanCheck === 'Ban') {
                    localStorage.removeItem('photogram-enter-refresh')
                    window.location.reload()
                }
            }
            checkBanUser()
            checkToken()
    }, [])

    return { isCheck }

}

export default useCheckReg