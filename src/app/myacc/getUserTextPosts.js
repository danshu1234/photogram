
const getUserTextPosts = async (setMyTextPosts) => {
    const userTextPosts = await fetch('http://localhost:4000/photos/get/user/text/posts', {credentials: 'include'})
    const resultUserTextPosts = await userTextPosts.json()
    setMyTextPosts(resultUserTextPosts)
}

export default getUserTextPosts