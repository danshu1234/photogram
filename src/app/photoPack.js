const getPhotoPacks = (imageBase64) => {
    const photosCountPack = Math.ceil(imageBase64.length / 10)
    let resultPhotos = []
    for (let i=0; i<photosCountPack; i++) {
        resultPhotos = [...resultPhotos, []]
    }
    console.log('Photos: ')
    console.log(resultPhotos)
    const imagesWithSequenNumbers = imageBase64.map((el, index) => {
        return {
            ...el,
            index: index,
        }
    })
    for (let item of imagesWithSequenNumbers) {
        const numberImage = Math.floor(item.index / 10)
        resultPhotos = resultPhotos.map((element, index) => {
            if (index === numberImage) {
                return [...element, {file: item.file, base64: item.base64}]
            } else {
                return element
            }
        })
    }
    return resultPhotos
}

export default getPhotoPacks