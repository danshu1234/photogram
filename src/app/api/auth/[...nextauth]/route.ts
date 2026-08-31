import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { connectToDatabase } from '@/lib/mongodb'
import GoogleProvider from 'next-auth/providers/google'

const handler = NextAuth({
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),

        CredentialsProvider({
            name: 'credentials',
            credentials: {
                login: { label: 'Email', type: 'email' },
                password: { label: 'Пароль', type: 'password' }
            },
            async authorize(credentials) {
                if (!credentials?.login || !credentials?.password) {
                    throw new Error('Заполните все поля')
                }

                const { db } = await connectToDatabase()
                
                const experimusers = await db.collection('experimusers')    

                const findUser = await experimusers.findOne({email: credentials.login})

                if (findUser) {
                    if (findUser.password === credentials.password) {
                        return {
                            id: '',
                            email: findUser.email,
                        }
                    } else {
                        return null
                    }
                } else {
                    return null
                }
            }
        })
    ],
    
    session: {
        strategy: 'jwt',
        maxAge: 60,
    },
    
    callbacks: {

        async signIn({ user, account }) {
            if (account?.provider === 'google') {
                const { db } = await connectToDatabase()
                
                const experimusers = await db.collection('experimusers')

                const findUser = await experimusers.findOne({email: user.email})
                if (findUser) {
                    return true
                } else {
                    return false
                }
            } else {
                return false
            }
        },

        async jwt({ token, user }) {
            if (user) {
                token.email = user.email
            }
            return token
        },
        
        async session({ session, token }) {
            if (session.user) {
                session.user.email = token.email
            }
            return session
        }
    },
    
    pages: {
        signIn: '/login',       
        error: '/auth/error'    
    },
    
    secret: process.env.NEXTAUTH_SECRET
})

export { handler as GET, handler as POST }