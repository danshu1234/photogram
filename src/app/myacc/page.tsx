'use client'

import { ChangeEvent, useEffect, useState } from "react";
import useCheckReg from "../CheckReg";
import useGetEmail from "../useGetEmail";
import CreatePhoto from "../CreatePhoto";
import styles from './MyPage.module.css';
import Avatar from "../Avatar";
import Photo from "../PhotoInterface";
import List from "../List";
import useNotif from "../useNotif"
import exitAcc from '../exitAcc'
import Call from "../Call";
import useOnlineStatus from "../useOnlineStatus";
import EnterQr from "./EnterQr";
import ReactCrop, { Crop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import TypeContent from "../TypeContent";
import TextPostInter from "../TextPostInter";
import getUserTextPosts from './getUserTextPosts'
import getDate from "../getDate";
import CreateTextPostInterface from "./CreateTextPostIntarface";

export default function MyPage() {
  const {} = useNotif()
  const {} = useCheckReg();
  const { trueEmail } = useGetEmail();
  const {} = useOnlineStatus()

  const [textPostInfo, setTextPostInfo] = useState <{header: string, text: string}> ({header: '', text: ''})
  const [typeContent, setTypeContent] = useState <string> ('Фото')
  const [createTextPost, setCreateTextPost] = useState <boolean> (false)
  const [keyAvatar, setKeyAvatar] = useState <number> (0)
  const [crop, setCrop] = useState<Crop>({
    unit: '%',
    x: 25,
    y: 25,
    width: 50,
    height: 50
  })
  const [imgRef, setImgRef] = useState<HTMLImageElement | null>(null)
  const [result, setResult] = useState('')
  const [cutAva, setCutAva] = useState <{base64: string, fileName: string} | null> (null)
  const [enterCode, setEnterCode] = useState <boolean> (false)
  const [openAcc, setOpenAcc] = useState<boolean>(false) 
  const [subs, setSubs] = useState<string[]>([])
  const [isModal, setIsModal] = useState<boolean>(false)
  const [myPhotos, setMyPhotos] = useState<Photo[] | null>(null)
  const [myTextPosts, setMyTextPosts] = useState<Photo[] | null> (null)

  let photosList;
  let open;
  let createTextPostShow;

  const getCropped = async () => {
    if (!imgRef || !crop.width || !crop.height) return
        
    const canvas = document.createElement('canvas')
    const scaleX = imgRef.naturalWidth / imgRef.width
    const scaleY = imgRef.naturalHeight / imgRef.height
        
    canvas.width = crop.width
    canvas.height = crop.height
        
    const ctx = canvas.getContext('2d')!
        
    ctx.drawImage(
        imgRef,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height
    )
        
    const resultPhoto = canvas.toDataURL('image/jpeg')
    const arr = resultPhoto.split(',')
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg'
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }

    
    if (cutAva?.fileName) {
      const resultFile = new File([u8arr], cutAva?.fileName, { type: mime })
      const formData = new FormData()
      formData.append('ava', resultFile)
      await fetch('http://localhost:4000/users-controller/new/avatar', {
        method: "PATCH",
        body: formData,
        credentials: 'include',
      })
      setCutAva(null)
      setKeyAvatar(keyAvatar + 1)
    }
  }

  useEffect(() => {
    console.log(myPhotos)
  }, [myPhotos])

  const closeAcc = async () => {
    const close = await fetch('http://localhost:4000/users-controller/close/acc', {
      method: "PATCH",
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })
    if (close.ok) {
      const resultClose = await close.text()
      if (resultClose === 'OK') {
        setOpenAcc(false)
      }
    } else {
      exitAcc()
    }
  }

  const openAccaunt = async () => {
    const opAcc = await fetch('http://localhost:4000/users-controller/open/acc', {
      method: "PATCH",
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })
    if (opAcc.ok) {
      const resultOpen = await opAcc.text()
      if (resultOpen === 'OK') {
        setOpenAcc(true)
      }
    } else {
      exitAcc()
    }
  }

  if (openAcc) {
    open = <img 
      src='/images/OOjs_UI_icon_unLock-ltr.svg.png' 
      width={30} 
      height={30} 
      onClick={closeAcc}
      alt="Открытый аккаунт"
    />
  } else {
    open = <img 
      src='/images/OOjs_UI_icon_secure-link.svg.png' 
      width={30} 
      height={30} 
      onClick={openAccaunt}
      alt="Закрытый аккаунт"
    />
  }

  if (createTextPost) {
    createTextPostShow = <CreateTextPostInterface textPostInfo={textPostInfo} myTextPosts={myTextPosts} setCreateTextPost={setCreateTextPost} setMyTextPosts={setMyTextPosts} setTextPostInfo={setTextPostInfo}/>
  }

  if (typeContent === 'Фото') {
      if (myPhotos !== null && myPhotos.length !== 0 && trueEmail !== '') {
        photosList = <List photos={myPhotos} setPhotos={setMyPhotos} trueEmail={trueEmail}/>
      } else if (myPhotos !== null && myPhotos.length === 0) {
        photosList = <h2 className={styles.noPhotos}>Вы еще не публиковали фото</h2>
      } else {
        photosList = <h2 className={styles.noPhotos}>Загрузка...</h2>
      }
  } else if (typeContent === 'Текстовые посты') {
    if (myTextPosts) {
      photosList = <TextPostInter textPosts={myTextPosts}/>
    }
  }

  useEffect(() => {
    if (trueEmail !== '') {
      const trueParamEmail = trueEmail
      const getMyPhotos = async () => {
        const getPhotos = await fetch(`http://localhost:4000/photos/get/user/photos`, {
          method: "POST",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ trueParamEmail }),
          credentials: 'include',
        })
        if (getPhotos.ok) {
          const resultPhotos = await getPhotos.json()
          setMyPhotos(resultPhotos.photos.map((el: any) => {
            return {
              ...el,
              photoIndex: 0,
              bonuce: false,
            }
          }))
        } else {
          exitAcc()
        }
      }
      getMyPhotos()
    }
  }, [trueEmail]);

  useEffect(() => {
    const getMySubs = async () => {
      const getAllSubs = await fetch('http://localhost:4000/users-controller/all/subs/and/country', {
        method: "GET",
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      })
      if (getAllSubs.ok) {
        const resultSubs = await getAllSubs.json()
        const result = resultSubs.subscribes.slice(1, resultSubs.length)
        setSubs(result)
      } else {
        exitAcc()
      }
    }
    getMySubs()
  }, [])
  
  useEffect(() => {
    const checkOpenStatus = async () => {
      const checkStatus = await fetch('http://localhost:4000/users-controller/check/open', {
        method: "GET",
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      })
      if (checkStatus) {
        const resultStatus = await checkStatus.json()
        setOpenAcc(resultStatus)
      } else {
        exitAcc()
      }
    }
    checkOpenStatus()
    getUserTextPosts(setMyTextPosts)
  }, [])

  return (
    <div className={styles.container}>
      <Call/>
      {enterCode === true ? <EnterQr setEnterCode={setEnterCode}/> : null}
      <header className={styles.header}>
        <Avatar type="edit" setCutAva={setCutAva} key={keyAvatar}/>
        {cutAva ? <div style={{width: 300, height: 200}}>
          <p onClick={() => setCutAva(null)}>X</p>
          <ReactCrop crop={crop} onChange={setCrop}>
            <img src={cutAva.base64} ref={setImgRef} />
          </ReactCrop>
          <button onClick={getCropped}>Обрезать</button>
        </div> : null}
        <span className={styles.email}>{trueEmail}</span>
        <h1 className={styles.title}>Мои фото</h1>
        <h3 
          className={styles.subsLink} 
          onClick={() => subs.length !== 0 && (window.location.href='/mysubs')}
        >
          Мои подписчики: <span className={styles.subsCount}>{subs.length}</span>
        </h3>
        <div className={styles.lockButton}>
          {open}
        </div>
        <button 
          className={styles.addButton}
          onClick={() => setIsModal(true)}
        >
          + Добавить фото
        </button>
        <button onClick={() => setCreateTextPost(true)}>Написать пост</button>
        {createTextPostShow}
      </header>
      {isModal && <CreatePhoto setIsModal={setIsModal}/>}
      <TypeContent typeContent={typeContent} setTypeContent={setTypeContent}/>
      <div className={styles.photosContainer}>
        {photosList}
      </div>
      <div className={styles.exitPanel}>
        <span onClick={() => setEnterCode(true)}>QR код для входа</span>
        <span 
          className={styles.exitButton} 
          onClick={async() => {
            await fetch('http://localhost:4000/users-controller/exit/acc', {
              method: "GET",
              credentials: 'include',
            })
            localStorage.removeItem('photogram-enter-refresh')
            window.location.reload()
          }}
        >
          Выйти
        </span>
        <span onClick={async() => {
          const changeToken = await fetch('http://localhost:4000/authorization-controller/change/token', {
            method: "GET",
            credentials: 'include',
          })
          const resultChangeToken = await changeToken.text()
          if (resultChangeToken === 'OK') {
            alert('Все сеансы кроме этого успешно завершены')
          }
        }}>Завершить все сеансы кроме текущего</span>
      </div>
    </div>
  );
}