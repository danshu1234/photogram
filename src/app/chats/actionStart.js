
export const getMyBanArr = async (setMyBanArr) => {
    const banArr = await fetch('http://localhost:4000/chats-controller/get/my/ban/mess', {
        method: "GET",
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    })
    const resultBanArr = await banArr.json()
    setMyBanArr(resultBanArr)
}

export const getUserPermAndSubs = async (trueParamEmail, setMySubs, setUserSubs, setUserPermMess) => {
    const getPermData = await fetch('http://localhost:4000/chats-controller/get/perm/data', {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trueParamEmail }),
        credentials: 'include',
    })
    const resultPermData = await getPermData.json()
    setMySubs(resultPermData.mySubs)
    setUserSubs(resultPermData.friendSubs)
    setUserPermMess(resultPermData.friendPermMess)
}

export const openChat = async (trueParamEmail) => {
    await fetch('http://localhost:4000/chats-controller/open/chat', {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trueParamEmail }),
        credentials: 'include',
    })
}

export const zeroMess = async (trueParamEmail) => {
    await fetch('http://localhost:4000/chats-controller/zero/mess', {
        method: "PATCH",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trueParamEmail }),
        credentials: 'include',
    })
}

export const getChatId = async (trueParamEmail, setChatId) => {
    const chatUserId = await fetch('http://localhost:4000/chats-controller/chat/id', {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trueParamEmail }),
        credentials: 'include',
    })
    const resultChatUserId = await chatUserId.text()
    setChatId(resultChatUserId)
}

export const getUsersChat = async (trueParamEmail, trueEmail, setUsersChat) => {
    if (!trueParamEmail.includes('@')) {
        const usersChat = await fetch('http://localhost:4000/chats-controller/get/users/chat', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
        const resultUsersChat = await usersChat.json()
        setUsersChat(resultUsersChat)
    } else {
        const resultUsersChat = [trueEmail, trueParamEmail]
        setUsersChat(resultUsersChat)
    }
}

export const getUsers = async (trueParamEmail, setParticipantsChat, setAdmin) => {
    const users = await fetch('http://localhost:4000/chats-controller/get/group/users', {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trueParamEmail }),
        credentials: 'include',
    })
    const resultUsers = await users.json()
    if (resultUsers.usersGroup !== 'PART_ERR') {
        console.log(resultUsers)
        setParticipantsChat(resultUsers.usersGroup)
        setAdmin(resultUsers.admin)
    } 
}

export const getAllUsers = async (setAllUsers) => {
  const allUsers = await fetch('http://localhost:4000/users-controller/get/all/users')
  const resultUsers = await allUsers.json()
  console.log('Here')
  setAllUsers(resultUsers)
}

export const getBanArr = async (trueParamEmail, setUsersBan) => {
    const banArr = await fetch(`http://localhost:4000/chats-controller/get/ban/mess/${trueParamEmail}`)
    const resultBanArr = await banArr.json()
    setUsersBan(resultBanArr)
}
