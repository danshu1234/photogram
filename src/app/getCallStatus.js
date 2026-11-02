
const getCallStatus = async (trueParamEmail) => {
    const callPerm = await fetch(`http://localhost:4000/users-controller/get/call/status/${trueParamEmail}`, {
        method: "GET",
        credentials: 'include',
    })
    const resultCallPerm = await callPerm.text()
    return resultCallPerm
}

export default getCallStatus