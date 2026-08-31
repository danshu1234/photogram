import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'

export async function POST(req: Request) {
    const body = await req.json()
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    await experimusers.insertOne({name: body.name, age: body.age, id: body.id})
    return new Response('OK')
}