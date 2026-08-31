import { connectToDatabase } from '@/lib/mongodb'
import { NextResponse } from 'next/server'

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    const findUser = await experimusers.findOne({id: id})
    if (findUser) {
        const newUserAge = findUser.age + 1
        await experimusers.findOneAndUpdate({id: id}, {$set: {age: newUserAge}}, {returnDocument: 'after'})
        return new Response('OK')
    }
}