import { getToken } from 'next-auth/jwt'

const getPayloadFromToken = async (req) => {
    const token = await getToken({ 
        req, 
        secret: process.env.NEXTAUTH_SECRET,
        cookieName: 'next-auth.session-token',
        secureCookie: false,
    })
    return token
}

export default getPayloadFromToken