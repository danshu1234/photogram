
export async function GET(
    req: Request,
    { params }: { params: Promise<{ name: string }> }
) {
    const { name } = await params
    console.log(`User name: ${name}`)
    return new Response('OK')
}