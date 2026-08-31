import { connectToDatabase } from '@/lib/mongodb'

const connectDataBase = async () => {
    const { db } = await connectToDatabase()
    const experimusers = await db.collection('experimusers')
    return experimusers
}

export default connectDataBase