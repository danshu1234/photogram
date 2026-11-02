'use client'

import { ChangeEvent, FC } from "react"

interface FileChangerProps{
    newAva: string;
    setAva: Function;
    setNewAva: Function;
    setCutAva: Function;
}

const FileChanger: FC <FileChangerProps> = (props) => {

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const avatarFile = e.target.files?.[0];
        if (avatarFile) {
            const reader = new FileReader();
            reader.onload = async (event) => {
                const base64 = event.target?.result as string;
                props.setCutAva({base64: base64, fileName: avatarFile.name})
            };
            reader.readAsDataURL(avatarFile);
        }
    };

    return (
        <div>
        <input 
            type="file" 
            accept="image/*"
            onChange={handleFileChange}
            id="avatar-upload"
            style={{display: 'none'}}
        />
        <label htmlFor="avatar-upload" style={{
            display: 'block',
            width: '100%',
            height: '100%',
            cursor: 'pointer'
        }}>
            {props.newAva ? <img src={props.newAva} style={{width: '100%', height: '100%', borderRadius: '100%'}}/> : <p style={{opacity: 0.7, color: 'black'}}>Загрузить аватар</p>}
        </label>
    </div>
    )
}

export default FileChanger