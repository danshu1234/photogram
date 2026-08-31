import Chat from "../Chat"

const sortChats = (finalChats: Chat[]) => {
    let myResultChats = []
    const pinnedChats = finalChats.filter((el: Chat) => el.pin === true)
    myResultChats = [...pinnedChats]
    const unpinnedChats = finalChats.filter((el: Chat) => el.pin === false) 
    unpinnedChats.sort((a: Chat, b: Chat) => b.messCount - a.messCount)
    myResultChats = [...myResultChats, ...unpinnedChats]
    return myResultChats
}

export default sortChats