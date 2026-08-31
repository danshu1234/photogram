
interface Comment{
    id: string,
    type: string,
    user: string,
    comment: string,
    userName: string,
    typeComment?: string,
    answerComment?: string,
    answers: string[],
}

export default Comment