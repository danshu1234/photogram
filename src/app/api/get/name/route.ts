import { NextRequest, NextResponse } from 'next/server'
import connectDataBase from '../../../dataBaseConnection'
import jwt from 'jsonwebtoken'
import getPayloadFromToken from '../../../payloadFromToken'

export async function GET(req: NextRequest) {
    const experimusers = await connectDataBase()
    const token = await getPayloadFromToken(req)
    if (token) {
        const findUser = await experimusers.findOne({email: token.email})
        if (findUser) {
            return new Response(findUser.name)
        } else {
            return new Response('User is not defined')
        }
    } else {
        return new Response('Unauthorized')
    }
}