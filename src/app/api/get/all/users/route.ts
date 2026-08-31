import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'

export async function GET(req: Request) {
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    const allUsers = await experimusers.find({}).toArray()
    const resultAllUsers = allUsers.map((el: any) => {
        return {
            name: el.name,
            age: el.age,
            id: el.id,
        }
    })
    return NextResponse.json(resultAllUsers)
}