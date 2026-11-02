import { useEffect } from "react"

const useActValues = (actPhotos, photos, actAllPhotos, allPhotos, actPhotoIndex, photoIndex, actTrueEmail, trueEmail, actMoreBtn, moreBtn, actTypeContent, typeContent, actTextPosts, textPosts, actAllText, allText, actTextIndex, textIndex, actMoreTextBtn, moreTextBtn, nominalPhotoCount, actNominalPhotoCount) => {

    useEffect(() => {
        actPhotos.current = photos
    }, [photos])
    
    useEffect(() => {
        actAllPhotos.current = allPhotos
    }, [allPhotos])
    
    useEffect(() => {
        actPhotoIndex.current = photoIndex
    }, [photoIndex])
    
    useEffect(() => {
        actTrueEmail.current = trueEmail
    }, [trueEmail])
    
    useEffect(() => {
        actMoreBtn.current = moreBtn
    }, [moreBtn])
    
    useEffect(() => {
        actTypeContent.current = typeContent
    }, [typeContent])
      
    useEffect(() => {
        actTextPosts.current = textPosts
    }, [textPosts])
    
    useEffect(() => {
        actAllText.current = allText
    }, [allText])
    
    useEffect(() => {
        actTextIndex.current = textIndex
    }, [textIndex])
    
    useEffect(() => {
        actMoreTextBtn.current = moreTextBtn
    }, [moreTextBtn])

    useEffect(() => {
        actNominalPhotoCount.current = nominalPhotoCount
    }, [nominalPhotoCount])

    return {}

}

export default useActValues