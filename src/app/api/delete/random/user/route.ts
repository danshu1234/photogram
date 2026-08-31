import { connectToDatabase } from '@/lib/mongodb'
import { NextResponse } from 'next/server'

export async function DELETE() {
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    const allUsers = await experimusers.find({}).toArray()
    if (allUsers) {
        const userId = allUsers.map((el: any) => el.id)
        const randomNum = Math.floor(Math.random() * userId.length)
        const resultDeleteId = userId[randomNum]
        const deleteUser =await experimusers.findOneAndDelete({id: resultDeleteId})
        return new Response(deleteUser.name)
    }
}