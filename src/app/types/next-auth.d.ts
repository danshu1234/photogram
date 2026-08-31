import 'next-auth'

declare module 'next-auth' {
    interface User {
        id: string,        
        email: string,
    }
    
    interface Session {
        user: {
            email: string,
        }
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        email: string,
    }
}