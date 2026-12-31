
const getAllPhotosAndSort = async (actPhotoIndex, type, actTrueEmail, setPhotoIndex, setAllPhotos, setPhotos, setMoreBtn, actAllPhotos, actPhotos, nominalPhotoCount, setNominalPhotoCount) => {
    const start = actPhotoIndex.current?.start
    const finish = actPhotoIndex.current?.finish
    const allPhotosRes = await fetch(`http://localhost:4000/photos/${type}/all`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ start, finish }),
        credentials: 'include',
    })
    const resultPhotosArr = await allPhotosRes.json()
    console.log('PHOTOS: ')
    console.log(resultPhotosArr)
    const resultNominalPhotoCount = nominalPhotoCount + resultPhotosArr.nominalPhotoCount
    let resultArr = []
    const users = resultPhotosArr.resultPhotos.map(el => el.email)
    const uniqueUsers = new Set(users)
    const resultUniqueUsers = Array.from(uniqueUsers)
    const resultUsers = await fetch('http://localhost:4000/users-controller/get/users/publish', {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resultUniqueUsers })
    })
    const usersPublish = await resultUsers.json()
    for (let item of resultPhotosArr.resultPhotos) {
      const findUser = usersPublish.find(el => el.email === item.email)
      if (findUser?.open === true) {
        resultArr.push(item)
      } else {
        if (findUser?.permUsers.includes(actTrueEmail.current) || item.email === actTrueEmail.current) {
          resultArr.push(item)
        }
      }
    }
    const finalArr = resultArr.map(el => {
      return {
        ...el,
        photoIndex: 0,
        bonuce: false,
      }
    })
    if (resultPhotosArr.newRecPhoto === true) {
      setPhotoIndex({start: 0, finish: 6})
    }
    let resultPhotos = []
    if (actPhotos.current && actAllPhotos.current) {
      setPhotos([...actPhotos.current, ...finalArr])
      setAllPhotos([...actAllPhotos.current, ...finalArr])
      resultPhotos = [...actPhotos.current, ...finalArr]
    } else {
      setPhotos(finalArr)
      setAllPhotos(finalArr)
      resultPhotos = [...finalArr]
    }
    console.log('Result: ')
    console.log(resultNominalPhotoCount)
    if (resultPhotosArr.allLength - resultNominalPhotoCount) {
        setPhotoIndex({start: actPhotoIndex.current.start + 6, finish: actPhotoIndex.current.finish + 6})
    } else if (resultPhotosArr.allLength - resultNominalPhotoCount === 0) {
        setMoreBtn(false)
    }
    setNominalPhotoCount(resultNominalPhotoCount)
}

export default getAllPhotosAndSort