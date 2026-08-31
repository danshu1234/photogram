import EncryptMess from "../../../../server-for-photogram/src/MessEncryptInterface"
import AnsMess from "./Answ"
import { SendPhoto } from "./page"

const buildFormData = (imageBase64: SendPhoto[], videoFile: {file: File, type: string} | null, trueEmail: string, files: File[], inputMess: string | EncryptMess[], formattedDate: string, type: string, messId: string, trueParamEmail: string, answMess: AnsMess | null, videoId: string, file?: File, fileName?: string, resultTextForMe?: string | EncryptMess[], previewVideo?: string, per?: string) => {
    const formData = new FormData()
    if (imageBase64.length !== 0) {
        for (let item of imageBase64) {
            formData.append('photo', item.file)
        }
    } else if (imageBase64.length === 0 && videoFile && !file) {
        formData.append('photo', videoFile.file)
    } else if (imageBase64.length === 0 && !videoFile && file) {
        formData.append('photo', file)
    }
    formData.append('user', trueEmail)
    if (videoFile === null) {
        if (type !== 'voice') {
            formData.append('text', JSON.stringify(inputMess))
        } else if (type === 'voice' && typeof inputMess === 'string') {
            formData.append('text', JSON.stringify(inputMess))
        }
    } else {
        if (type === 'video' && videoFile) {
            formData.append('text', JSON.stringify(videoFile.file.name))
        }
    }
    if (previewVideo) {
        formData.append('previewVideo', previewVideo)
    }
    formData.append('date', formattedDate)
    formData.append('id', messId)
    formData.append('ans', JSON.stringify(answMess))
    formData.append('trueParamEmail', trueParamEmail)
    if (per) {
        formData.append('per', per)
    } else {
        formData.append('per', '')
    }
    formData.append('type', type)
    formData.append('videoId', videoId)
    return formData
}

export default buildFormData