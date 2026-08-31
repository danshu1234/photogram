import { connectToDatabase } from '@/lib/mongodb'
import { NextResponse } from 'next/server'

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    const findUser = await experimusers.findOne({id: id})
    return NextResponse.json(findUser)
}