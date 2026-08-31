
const getChats = async () => {
    const chats = await fetch('http://localhost:4000/chats-controller/get/chats', {
        method: "GET",
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
    })
    const resultChats = await chats.json()
    return resultChats
}

export default getChats