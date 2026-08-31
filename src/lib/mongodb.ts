import { MongoClient } from 'mongodb'

const MONGODB_URI = 'mongodb+srv://myBase:malfeya227@cluster0.gfyldwo.mongodb.net/blog'
const MONGODB_DB = 'blog'

let cachedClient: MongoClient | null = null
let cachedDb: any = null

export async function connectToDatabase() {
    if (cachedClient && cachedDb) {
        return { client: cachedClient, db: cachedDb }
    }

    const client = await MongoClient.connect(MONGODB_URI)
    const db = client.db(MONGODB_DB)

    cachedClient = client
    cachedDb = db

    return { client, db }
}