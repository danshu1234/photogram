'use client'

import { FC, useEffect, useState } from "react"
import useGetTrueParamEmail from "@/app/useGetTrueParamEmail"
import useGetEmail from "@/app/useGetEmail"
import useNotif from "@/app/useNotif"
import Call from "@/app/Call"
import useOnlineStatus from "@/app/useOnlineStatus"
import { Message } from "@/app/Chat"
import { ClipLoader, RingLoader } from "react-spinners"
import { fileTypeFromBlob } from 'file-type';
import JSZip from "jszip"
import decryptMess from "@/app/chats/decrpytMess"

interface PhotoInfo{
    messId: string;
    photoId: string;
    url: string;
    user: string;
    date: string;
}

interface VideoMess extends Message{
    videoSrc: string;
}

interface VideoMessage{
    date: string;
    videoMessages: VideoMess[];
}

const Files: FC = () => {

    const {} = useNotif()
    const {} = useOnlineStatus()

    const { trueEmail } = useGetEmail()

    const { trueParamEmail } = useGetTrueParamEmail()

    const [typeFile, setTypeFile] = useState <string> ('photo')
    const [bigPhoto, setBigPhoto] = useState <PhotoInfo | string | null> (null)
    const [resultPhotos, setResultPhotos] = useState <PhotoInfo[] | null> (null) 
    const [resultVideos, setResultVideos] = useState <VideoMessage[] | null> (null)
    const [resultFiles, setResultFiles] = useState <Message[]> ([])
    let showFiles;
    let showBigPhoto;

    const scrollToMess = (messId: string) => {
        localStorage.setItem('messScrollId', messId)
        window.location.href=`/chats/${trueParamEmail}`
    }

    useEffect(() => {
        console.log('Files: ')
        console.log(resultFiles)
    }, [resultFiles])

    if (bigPhoto) {
        if (typeof bigPhoto === 'string') {
            showBigPhoto = <RingLoader/>
        } else {
            showBigPhoto = <div>
                <p onClick={() => setBigPhoto(null)}>X</p>
                <img src={bigPhoto.url} width={300} height={300}/>
                <h3>{bigPhoto.user}</h3>
                <h4>{bigPhoto.date}</h4>
                <p onClick={() => scrollToMess(bigPhoto.messId)}>Показать в чате</p>
            </div>
        }
    }

    const changeVideo = (videoSrc: string, messId: string, date: string): VideoMessage[] => {
        if (resultVideos) {
            const newVideos = resultVideos.map(el => {
                if (el.date === date) {
                    const resultVideoMess = el.videoMessages.map(element => {
                        if (element.id === messId) {
                            return {
                                ...element,
                                videoSrc: videoSrc,
                            }
                        } else {
                            return element
                        }
                    })
                    return {
                        date: el.date,
                        videoMessages: resultVideoMess,
                    }
                } else {
                    return el
                }
            })
            return newVideos
        } else {
            return []
        }
    }

    const downloadFile = async (messId: string) => {
        const file = await fetch('http://localhost:4000/chats-controller/get/file', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ messId, trueParamEmail }),
            credentials: 'include',
        })
        const resultFile = await file.blob()
        const fileType = await fileTypeFromBlob(resultFile)
        const url = URL.createObjectURL(resultFile);
        const a = document.createElement('a');
        a.href = url;
        a.download = `file.${fileType?.ext}`; 
        a.click();
        URL.revokeObjectURL(url);
    }

    useEffect(() => {
        console.log('Videos: ')
        console.log(resultVideos)
    }, [resultVideos])

    if (typeFile === 'photo') {
        if (resultPhotos !== null) {
            if (resultPhotos.length !== 0) {
                showFiles = <ul>
                    {resultPhotos.map((item, index) => {
                        let photoShow;

                        if (item.url !== '') {
                            photoShow = <li key={index}><img src={item.url} width={100} height={100} onClick={async() => {
                                setBigPhoto('loading')
                                const messId = item.messId
                                const photoId = item.photoId
                                const bigPhoto = await fetch('http://localhost:4000/chats-controller/big/photos', {
                                    method: "POST",
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },     
                                    body: JSON.stringify({ trueParamEmail, messId, photoId }),
                                    credentials: 'include',
                                })
                                const resultBigPhoto = await bigPhoto.blob()
                                const imageUrl = URL.createObjectURL(resultBigPhoto)
                                setBigPhoto({messId: messId, photoId: item.photoId, url: imageUrl, user: item.user, date: item.date})
                            }}/></li>
                        } else {
                            photoShow = <li key={index}><img src='/images/free-icon-graduation-pictures-8924667.png' width={100} height={100} onClick={async() => {
                                const messId = item.messId
                                const photoId = item.photoId
                                const base64 = await fetch('http://localhost:4000/chats-controller/get/photo/by/id', {
                                    method: "POST",
                                    headers: {
                                        'Content-Type': 'application/json',
                                    },     
                                    body: JSON.stringify({ trueParamEmail, messId, photoId }),
                                    credentials: 'include',
                                })
                                const resultBase64 = await base64.text()
                                const newPhotos = resultPhotos.map(el => {
                                    if (el.photoId === item.photoId) {
                                        return {
                                            ...el,
                                            url: resultBase64,
                                        }
                                    } else {
                                        return el
                                    }
                                })
                                setResultPhotos(newPhotos)
                            }}/></li>
                        }
                        return photoShow
                    })}
                </ul>
            } else {
                showFiles = <h2>В этом чате пока нет фото</h2>
            }
        } else {
            showFiles = <h3>Загрузка...</h3>
        }
    } else if (typeFile === 'video') {
        if (resultVideos) {
            if (resultVideos.length !== 0) {
                showFiles = <ul>
                    {resultVideos.map((item, index) => {
                        return <li key={index}>
                            <div>
                                <p>{item.date}</p>
                                {item.videoMessages.map((item, index) => {
                                    if (item.videoSrc === '') {
                                        return <div key={index}>
                                            <img src='/images/Play_groen.png' width={200} height={200} style={{cursor: 'pointer'}} onClick={async() => {
                                                const videoMessId: string = item.text
                                                const videoLoad = changeVideo('loading', item.id, item.date)
                                                setResultVideos(videoLoad)
                                                const video = await fetch('http://localhost:4000/chats-controller/video', {
                                                    method: "POST",
                                                    headers: {
                                                        'Content-Type': 'application/json',
                                                    },
                                                    body: JSON.stringify({ videoMessId, trueParamEmail }),
                                                    credentials: 'include',
                                                })
                                                const resultVideo = await video.blob()
                                                const zip = new JSZip();
                                                const loadedZip = await zip.loadAsync(resultVideo);
                                                
                                                for (const [filename, file] of Object.entries(loadedZip.files)) {
                                                    if (!file.dir) {
                                                        const blob = await file.async('blob');
                                                        const videoUrl = URL.createObjectURL(blob)
                                                        const newVideos = changeVideo(videoUrl, item.id, item.date)
                                                        setResultVideos(newVideos)
                                                    }
                                                }
                                            }}/>
                                            <p onClick={() => scrollToMess(item.id)}>Показать в чате</p>
                                        </div>
                                    } else if (item.videoSrc !== '' && item.videoSrc !== 'loading') {
                                        return <video key={index} src={item.videoSrc} controls={true} width={200} height={200}/>
                                    } else if (item.videoSrc === 'loading') {
                                        return <div key={index} style={{width: 200, height: 200, backgroundColor: 'gray'}}><ClipLoader/></div>
                                    }
                                })}
                            </div>
                        </li>
                    })}
                </ul>
            } else {
                showFiles = <h2>В этом чате пока нет видео</h2>
            }
        } else {
            showFiles = <h3>Загрузка...</h3>
        }
    } else {
        if (resultFiles !== null) {
            if (resultFiles.length !== 0) {
                showFiles = <ul>
                    {resultFiles.map((item, index) => {
                        const findDotIndex = item.text.split('').indexOf('.')
                        const resultExstension = item.text.slice(findDotIndex, item.text.length)
                        if (resultExstension === '.docx') {
                            return <li key={index} onClick={() => downloadFile(item.id)}>
                                <img src='/images/7271005.png' width={100} height={100}/>
                                <p>{item.text}</p>
                                <p onClick={(e) => {
                                    e.stopPropagation()
                                    scrollToMess(item.id)
                                }}>Показать в чате</p>
                            </li>
                        } else if (resultExstension === '.pdf') {
                            return <li key={index} onClick={() => downloadFile(item.id)}>
                                <img src='/images/0xpj6n9hwyvcgr2cbtz4smr9l128iht4.png' width={100} height={100}/>
                                <p>{item.text}</p>
                                <p onClick={(e) => {
                                    e.stopPropagation()
                                    scrollToMess(item.id)
                                }}>Показать в чате</p>
                            </li>
                        } else if (resultExstension === '.xlsx') {
                            return <li key={index} onClick={() => downloadFile(item.id)}>
                                <img src='/images/9496502.png' width={100} height={100}/>
                                <p>{item.text}</p>
                                <p onClick={(e) => {
                                    e.stopPropagation()
                                    scrollToMess(item.id)
                                }}>Показать в чате</p>
                            </li>
                        } else if (resultExstension === '.mp3') {
                            return <li key={index} onClick={() => downloadFile(item.id)}>
                                <img src='/images/icons8-music-mp3-50.png' width={100} height={100}/>
                                <p>{item.text}</p>
                                <p onClick={(e) => {
                                    e.stopPropagation()
                                    scrollToMess(item.id)
                                }}>Показать в чате</p>
                            </li>
                        }
                    })}
                </ul>
            } else {
                showFiles = <h2>В этом чате пока нет файлов</h2>
            }
        } else {
            showFiles = <h3>Загрузка...</h3>
        }
    }

    const getFiles = async () => {
        const getMess = await fetch(`http://localhost:4000/chats-controller/get/mess`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trueParamEmail }),
            credentials: 'include',
        })
        let resultVideoMessages: VideoMessage[] = []
        const resultMess = await getMess.json()
        const videoMess = resultMess.filter((el: Message) => el.typeMess === 'video')
        if (videoMess.length !== 0) {
            const datesArr = videoMess.map((el: Message) => el.date)
            const uniqueDate: string[] = Array.from(new Set(datesArr))
            const resultVideosMess = uniqueDate.map(el => {
                const thisDateVideoMess: VideoMess[] = videoMess.filter((element: Message) => element.date === el).map((element: Message) => {
                    return {
                        ...element,
                        videoSrc: '',
                    }
                })
                return {
                    date: el,
                    videoMessages: thisDateVideoMess,
                }
            })
            resultVideoMessages = resultVideosMess
        }
        let photos: PhotoInfo[] = []
        for (let item of resultMess) {
            if (item.photos.length !== 0) {
                for (let el of item.photos) {
                    photos = [...photos, {url: el.base64, user: item.user, date: item.date, messId: item.id, photoId: el.id}]
                }
            }
        }
        const files = decryptMess(resultMess.filter(((el: Message) => el.typeMess === 'file')), trueEmail)
        setResultPhotos(photos)
        setResultVideos(resultVideoMessages.reverse())
        setResultFiles(files)
    }

    useEffect(() => {
        if (trueEmail !== '' && trueParamEmail !== '') {
            getFiles()
        }
    }, [trueEmail, trueParamEmail])

    useEffect(() => {
        console.log('Result photossssssssss: ')
        console.log(resultPhotos)
    }, [resultPhotos])
    

    return (
        <div>
            <p onClick={() => setTypeFile('photo')}>Фото</p>
            <p onClick={() => setTypeFile('video')}>Видео</p>
            <p onClick={() => setTypeFile('files')}>Файлы</p>
            {showFiles}
            <Call/>
            {showBigPhoto}
        </div>
    )
}

export default Files