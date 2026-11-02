import Chat from "../Chat"

const sortChats = (finalChats: Chat[]) => {
    let myResultChats = []
    const pinnedChats = finalChats.filter((el: Chat) => el.pin === true)
    myResultChats = [...pinnedChats]
    const unpinnedChats = finalChats.filter((el: Chat) => el.pin === false) 
    console.log('Unpinned chats: ')
    console.log(unpinnedChats)
    unpinnedChats.sort((a: Chat, b: Chat) => Number(b.messages[b.messages.length - 1].id) - Number(a.messages[a.messages.length - 1].id))
    myResultChats = [...myResultChats, ...unpinnedChats]
    return myResultChats
}

export default sortChats