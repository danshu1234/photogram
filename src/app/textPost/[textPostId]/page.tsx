'use client'

import Photo from "@/app/PhotoInterface";
import { useParams } from "next/navigation";
import { FC, useEffect, useState } from "react";
import { franc } from 'franc';
import useGetEmail from "@/app/useGetEmail";

const TextPost: FC = () => {

    const { trueEmail } = useGetEmail()
    const [langText, setLangText] = useState <string> ('')
    const [textPost, setTextPost] = useState <Photo | null> (null)

    const params = useParams()

    let textPostShow;
    let translateShow;
    let deleteBtn;

    if (trueEmail === textPost?.email) {
        deleteBtn = <p onClick={async() => {
            const photoId = textPost.id
            const deleteTextPost = await fetch('http://localhost:4000/photos/delete/photo', {
                method: "DELETE",
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ photoId }),
                credentials: 'include',
            })
            const resultDeleteTextPost = await deleteTextPost.text()
            if (resultDeleteTextPost === 'OK') {
                window.history.back()
            }
        }}>Удалить пост</p>
    }

    if (langText !== 'rus' && langText !== '') {
        translateShow = <p onClick={async() => {
            if (textPost) {
                if (textPost.text) {
                    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${langText}&tl=ru&dt=t&q=${encodeURIComponent(textPost?.text)}`;
                    const res = await fetch(url);
                    const data = await res.json();
                    const translated = data[0].map((x: any) => x[0]).join('');
                    if (textPost) {
                        setTextPost({...textPost, text: translated})
                    }
                }
            }
        }}>Перевести</p>
    }

    if (textPost) {
        textPostShow = (
            <article style={styles.article}>
                <div style={styles.topStripe}></div>

                <div style={styles.content}>
                    <div style={styles.authorRow}>
                        <div>
                            <h3 style={styles.email}>{textPost.email}</h3>
                            <p style={styles.date}>{textPost.date}</p>
                        </div>
                    </div>

                    <h2 style={styles.header}>{textPost.header}</h2>

                    <div style={styles.divider}></div>

                    <p style={styles.text}>{textPost.text}</p>
                </div>
            </article>
        )
    } else {
        textPostShow = (
            <div style={styles.loadingWrapper}>
                <div style={styles.spinner}></div>
                <p style={styles.loadingText}>Загрузка...</p>
            </div>
        )
    }
    
    useEffect(() => {
        const getTextPost = async () => {
            const textPostId = params.textPostId
            const textPost = await fetch(`http://localhost:4000/photos/get/text/post/${textPostId}`)
            const resultTextPost = await textPost.json()
            setTextPost(resultTextPost)
        }
        getTextPost()
    }, [])
    
    useEffect(() => {
        if (textPost) {
            const lang = franc(textPost.text)
            setLangText(lang)
        }
    }, [textPost])

    return (
        <div style={styles.page}>
            {textPostShow}
            {translateShow}
            {deleteBtn}
        </div>
    )
}

const styles: { [key: string]: React.CSSProperties } = {
    page: {
        minHeight: '100vh',
        width: '100%',
        background: 'linear-gradient(135deg, #f8fafc 0%, rgba(238, 242, 255, 0.4) 50%, rgba(250, 245, 255, 0.4) 100%)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
    },
    article: {
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'transparent',
    },
    topStripe: {
        height: '6px',
        width: '100%',
        background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
    },
    content: {
        width: '100%',
        maxWidth: '860px',
        margin: '0 auto',
        padding: '64px 40px 80px 40px',
        boxSizing: 'border-box',
        flex: 1,
    },
    authorRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '40px',
    },
    avatar: {
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ffffff',
        fontSize: '20px',
        fontWeight: 700,
        boxShadow: '0 10px 20px -8px rgba(99, 102, 241, 0.5)',
        flexShrink: 0,
    },
    email: {
        margin: 0,
        color: '#1e293b',
        fontWeight: 600,
        fontSize: '16px',
    },
    date: {
        margin: '2px 0 0 0',
        color: '#94a3b8',
        fontSize: '14px',
    },
    header: {
        margin: '0 0 24px 0',
        color: '#0f172a',
        fontSize: '44px',
        fontWeight: 800,
        lineHeight: 1.15,
        letterSpacing: '-0.03em',
    },
    divider: {
        width: '96px',
        height: '4px',
        background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)',
        borderRadius: '999px',
        marginBottom: '40px',
    },
    text: {
        margin: 0,
        color: '#334155',
        fontSize: '19px',
        lineHeight: 1.8,
        whiteSpace: 'pre-wrap',
    },
    loadingWrapper: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
    },
    spinner: {
        width: '48px',
        height: '48px',
        border: '4px solid #6366f1',
        borderTopColor: 'transparent',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
    },
    loadingText: {
        color: '#475569',
        fontWeight: 500,
        margin: 0,
    },
}

export default TextPost