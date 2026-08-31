import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import jwt from 'jsonwebtoken'
import { getToken } from 'next-auth/jwt'

export async function GET(req: NextRequest) {
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    const token = await getToken({ 
        req, 
        secret: process.env.NEXTAUTH_SECRET,
        cookieName: 'next-auth.session-token',
        secureCookie: false,
    })
    if (token) {
        return new Response('OK')
    } else {
        return new Response('Unauthorized')
    }
}