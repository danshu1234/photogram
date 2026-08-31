
export async function GET(
    req: Request,
    { params }: { params: Promise<{ name: string, country: string }> }
) {
    const { name, country } = await params
    console.log(`User name: ${name}`)
    console.log(`User from: ${country}`)
    return new Response('OK')
}