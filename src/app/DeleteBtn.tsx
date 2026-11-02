'use client'
import { FC, useEffect, useState, memo } from "react"
import FileChanger from "./FileChanger"
import styles from './PhotoDisplay.module.css';
import Photo from "./PhotoInterface";

interface DeleteBtnProps {
    id: string;
    setPhotos: Function;
    photos: Photo[];
}

const DeleteBtn: FC<DeleteBtnProps> = (props) => {


    return (
        <button className={styles.actionBtn} onClick={async () => {
            const photoId = props.id
            const deletePhoho = await fetch('http://localhost:4000/photos/delete/photo', {
                method: "DELETE",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ photoId }),
                credentials: 'include',
            });
            const resultDeletePhoto = await deletePhoho.text()
            if (resultDeletePhoto === 'OK') {
                props.setPhotos(props.photos.filter(el => el.id !== props.id));
            }
        }}>Удалить</button>
    )
}

export default memo(DeleteBtn)