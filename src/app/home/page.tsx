'use client'

import { ChangeEvent, useEffect, useRef, useState } from "react";
import useCheckReg from "../CheckReg";
import Photo from "../PhotoInterface";
import NotifsList from "../NotifsList";
import List from "../List";
import FeedbackBtn from "../FeedbackBtn";
import useGetEmail from "../useGetEmail";
import Link from "next/link";
import styles from './Home.module.css';
import Search from "../Search";
import { RingLoader } from "react-spinners";
import NameSearch from "../NameSearch";
import UserInterface from "../UserInterface";
import { io } from "socket.io-client";
import registerServiceWorker from "../RegisterServiceWorker";
import getUserChats from "../getChats";
import exitAcc from "../exitAcc";
import Call from "../Call";
import useOnlineStatus from "../useOnlineStatus"
import useCheckPrivateKey from "../useCheckPrivateKey";
import getNotifsMess from "../getNotifsMess"
import getAllPhotosAndSort from './getPosts'
import useActValues from './useActValues'
import TypeContent from "../TypeContent";
import TextPostInter from "../TextPostInter";

export default function Home() {

  interface KeyWord{
    label: string;
    word: string;
  }

  interface Notif{
    type: string,
    photoId?: string,
    user: string,
    photoCount?: number,
  }

  const { isCheck } = useCheckReg()
  const { trueEmail, setTrueEmail } = useGetEmail()

  const {} = useOnlineStatus()  
  const {} = useCheckPrivateKey()

  const getMyNotifs = async () => {
    const getNotifs = await fetch(`http://localhost:4000/users-controller/get/notifs`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })
    if (getNotifs.ok) {
      const resultNotifs = await getNotifs.json()
      setNotifs(resultNotifs)
    } else {
      exitAcc()
    }
  }

  useEffect(() => {
    getMyNotifs()
  }, [])


  const actNominalPhotoCount = useRef<number>(0)
  const actMoreTextBtn = useRef<boolean>(null)
  const actTextPosts = useRef<Photo[]>(null)
  const actAllText = useRef<Photo[]>(null)
  const actTextIndex = useRef<{start: number, finish: number}>({start: 0, finish: 0})
  const actTypeContent = useRef<string>(null)
  const actMoreBtn = useRef<boolean>(null)
  const actTrueEmail = useRef<string>('')
  const actPhotos = useRef<Photo[]>(null)
  const actAllPhotos = useRef<Photo[]>(null)
  const actPhotoIndex = useRef<{start: number, finish: number}>({start: 0, finish: 0})
  const divRef = useRef<HTMLDivElement>(null)

  const [socketId, setSocketId] = useState <string> ('')
  
  const [nominalPhotoCount, setNominalPhotoCount] = useState <number> (0)
  const [typeContent, setTypeContent] = useState <string> ('Фото')
  const [activeKeyWord, setActiveKeyWord] = useState <string> ('rec')
  const [keyWords, setKeyWords] = useState <KeyWord[] | null> (null)
  const [messCount, setMessCount] = useState <number> (0)
  const [sharePost, setSharePost] = useState <string> ('')
  const [isNotifs, setIsNotifs] = useState <boolean> (false)
  const [notifs, setNotifs] = useState <Notif[]> ([])

  const [subs, setSubs] = useState <Photo[]> ([])

  const [opacity, setOpacity] = useState <{all: number, sub: number}> ({all: 1, sub: 0.6})

  const [keyWordPhotos, setKeyWordPhotos] = useState <{label: string, photos: Photo[]}[] | null> (null)
  const [allPhotos, setAllPhotos] = useState <Photo[] | null> ([])
  const [textPosts, setTextPosts] = useState <Photo[] | null> (null)
  const [moreTextBtn, setMoreTextBtn] = useState <boolean> (true)
  const [allText, setAllText] = useState <Photo[] | null> ([])
  const [textIndex, setTextIndex] = useState <{start: number, finish: number}> ({start: 0, finish: 6})
  const [photoIndex, setPhotoIndex] = useState <{start: number, finish: number}> ({start: 0, finish: 6})
  const [moreBtn, setMoreBtn] = useState <boolean> (true)

  const [savePhotos, setSavePhotos] = useState <string[]> ([])

  const [date, setDate] = useState <string> ('')

  const [photos, setPhotos] = useState <Photo[] | null> (null)

  const {} = useActValues(actPhotos, photos, actAllPhotos, allPhotos, actPhotoIndex, photoIndex, actTrueEmail, trueEmail, actMoreBtn, moreBtn, actTypeContent, typeContent, actTextPosts, textPosts, actAllText, allText, actTextIndex, textIndex, actMoreTextBtn, moreTextBtn, nominalPhotoCount, actNominalPhotoCount)

  let photosList;
  let notifsList;
  let subsListBtn;
  let feechWindow;
  let showKeyWords;

  const getMySubs = async () => {
    const getMySubs = await fetch('http://localhost:4000/users-controller/get/subs/user', {
      method: "GET",
      credentials: 'include',
    })
    const resultSubs = await getMySubs.json()
    if (resultSubs.length !== 0) {
      if (photos !== null) {
        let resultArr = []
        for (let item of photos) {
          if (resultSubs.includes(item.email)) {
            resultArr.push(item)
          }
        }
        const finalSubs = resultArr.map(el => {
          return {
            ...el,
            photoIndex: 0,
          }
        })
        setSubs(finalSubs)
      }
    }
  }

  const getUserLabels = async () => {
    const keyWords = await fetch('http://localhost:4000/users-controller/get/key/words', {
      method: "GET",
      credentials: 'include',
    })
    const resultKeyWords = await keyWords.json()
    let keyWordsUser: KeyWord[] = [{label: 'rec', word: 'Рекомендации'}]
    if (resultKeyWords.length !== 0) {
      for (let item of resultKeyWords.keyWords) {
        const label = item.label.split(', ')[0]
        keyWordsUser = [...keyWordsUser, {label: item.label, word: label}]
      }
      setKeyWordPhotos(resultKeyWords.labelPhoto)
      setKeyWords(keyWordsUser)
    }
  }

  useEffect(() => {
    if (photos !== null) {
      if (photos.length !== 0) {
        getMySubs()
      }
    }
  }, [photos])

  useEffect(() => {
    if (trueEmail !== '') {
      getAllPhotosAndSort(actPhotoIndex, 'postsPhotos', actTrueEmail, setPhotoIndex, setAllPhotos, setPhotos, setMoreBtn, actAllPhotos, actPhotos, nominalPhotoCount, setNominalPhotoCount)
      getAllPhotosAndSort(actTextIndex, 'postsText', actTrueEmail, setTextIndex, setAllText, setTextPosts, setMoreTextBtn, actAllText, actTextPosts, nominalPhotoCount, setNominalPhotoCount)
    }
  }, [trueEmail])

  useEffect(() => {
    getUserLabels()
  }, [])

  useEffect(() => {
    if (date === 'Все') {
      setPhotos(allPhotos)
    } else if (date !== 'Все' && date !== '') {
      const resultArr = allPhotos?.filter(el => el.date === date)
      if (resultArr){
        setPhotos(resultArr)
      } 
    }
  }, [date])


  useEffect(() => {
    registerServiceWorker()
  }, [])

  useEffect(() => {
    console.log('Text posts: ')
    console.log(textPosts)
  }, [textPosts])

  useEffect(() => {
    
  const socket = io('http://localhost:4000');

  socket.on('connect', () => {
    if (socket.id) {
      setSocketId(socket.id)
    }
  });

  socket.on('replyMessage', async(message) => {
      if (message.type === 'message') {
        const user = message.user
          if (document.visibilityState !== 'visible') {
            setTrueEmail(prevTrueEmail => {
              getUserChats('', user)
              return prevTrueEmail
            })
          }
        setMessCount(prev => prev + 1)
      } else if (message.type === 'onlineStatus') {
        const userEmail = message.user
            await fetch('http://localhost:4000/users-controller/give/online/status', {
                method: "POST",
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userEmail })
            })
      } else if (message.type === 'delete') {
        setMessCount(prev => prev - 1)
      } else if (message.type === 'notif') {
        setNotifs(prevNotifs => {
          const newNotifs = [...prevNotifs, {type: message.typeNotif, user: message.user}]
          return newNotifs
        })
      }
      })

  const handleScroll = () => {
    console.log('Скролл страницы!')
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) {
      if (actTypeContent.current === 'Фото') {
        if (actMoreBtn.current === true) {
          console.log('HEREEEEEEEE')
          getAllPhotosAndSort(actPhotoIndex, 'postsPhotos', actTrueEmail, setPhotoIndex, setAllPhotos, setPhotos, setMoreBtn, actAllPhotos, actPhotos, actNominalPhotoCount.current, setNominalPhotoCount)
        }
      } else {
        if (actMoreTextBtn.current === true) {
          getAllPhotosAndSort(actTextIndex, 'postsText', actTrueEmail, setTextIndex, setAllText, setTextPosts, setMoreTextBtn, actAllText, actTextPosts, actNominalPhotoCount.current, setNominalPhotoCount)
        }
      }
    }
  }
  
  window.addEventListener('scroll', handleScroll)

  return () => {
    socket.disconnect(); 
    window.removeEventListener('scroll', handleScroll)
  };
}, []);

  useEffect(() => {
    console.log('PHOTO INDEX: ')
    console.log(photoIndex)
  }, [photoIndex])


  useEffect(() => {
    if (socketId !== '' && trueEmail !== '') {
      console.log(socketId)
      const addSocket = async () => {
          await fetch('http://localhost:4000/users-controller/add/socket', {
          method: "PATCH",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ socketId }),
          credentials: 'include',
      })
      }
      addSocket()
    }
  }, [socketId, trueEmail])

  if (subs.length !== 0) {
    subsListBtn = <p className={styles.subsListBtn} style={{cursor: 'pointer', opacity: opacity.sub}} onClick={() => {
      setPhotos(subs)
      setOpacity({all: 0.6, sub: 1})
    }}>Мои подписки</p>
  }

  if (isNotifs) {
    notifsList = <NotifsList notifs={notifs} setIsNotifs={setIsNotifs} setNotifs={setNotifs}/>
  }

  if (keyWords) {
    if (keyWords.length !== 0) {
      showKeyWords = <ul style={{listStyle: 'none'}}>
        {keyWords.map((item, index) => {
          if (item.label === activeKeyWord) {
            return <li key={index} style={{color: 'black'}}>{item.word}</li>
          } else {
            return <li key={index} style={{color: 'gray'}} onClick={() => {
              if (item.label === 'rec') {
                if (allPhotos) {
                  setPhotos([...allPhotos])
                  setActiveKeyWord(item.label)
                }
              } else {
                if (keyWordPhotos) {
                  const photoKeyWord = keyWordPhotos.find(el => el.label === item.label)
                  if (photoKeyWord) {
                    setPhotos(photoKeyWord.photos)
                    setActiveKeyWord(item.label)
                  }
                }
              }
            }}>{item.word}</li>
          }
        })}
      </ul>
    }
  }

  if (typeContent === 'Фото') {
      if (photos === null) {
        photosList = <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '200px',
          width: '100%'
        }}>
        <RingLoader/>
      </div>
      } else {
        if (photos.length !== 0 && trueEmail !== '') {
        photosList = <List photos={photos} setPhotos={setPhotos} setSavePhotos={setSavePhotos} setSharePost={setSharePost} trueEmail={trueEmail}/>
      } else {
        photosList = <h2 className={styles.noPhotos}>Фото не найдены</h2>
      }
    }
  } else if (typeContent === 'Текстовые посты') {
      if (textPosts) {
        photosList = <TextPostInter textPosts={textPosts}/>
    }
  }

  return (
    <div className={styles.home} ref={divRef}>
      {isCheck ? <div>
        <header className={styles.header}>
        <img src='/images/Circle-icons-chat.svg.png' width={50} height={50} className={styles.messagesIcon} onClick={() => window.location.href='/chats'}/>
        <h1 className={styles.logo} onClick={() => window.location.reload()}>Photogram</h1>
        <FeedbackBtn/>
        <div className={styles.controls}>
          <div 
            className={`${styles.notifs} ${notifs.length ? styles.hasNotifs : ''}`} 
            onClick={() => {
              if (notifs.length !== 0) {
                setIsNotifs(true)
              }
            }}
          >
            🔔 {Array.isArray(notifs) ? notifs.length : 0}
          </div>
          <Link href={'/myacc'} className={styles.myAccLink}>Мой аккаунт</Link>
        </div>
      </header>
      
      {notifsList}
      <main className={styles.main}>
        <Call/>
        {subsListBtn}
        <Search/>
        <NameSearch type="users"/>
        {showKeyWords}
        {feechWindow}
        <TypeContent typeContent={typeContent} setTypeContent={setTypeContent}/>
        {photosList}
      </main>
      </div> : <RingLoader/>}
    </div>
  );
}
