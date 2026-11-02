import { FC, useState } from "react";

interface TypeContent{
    typeContent: string;
    setTypeContent: Function;
}

const TypeContent: FC <TypeContent> = (props) => {

    const types: string[] = ['Фото', 'Текстовые посты']

    return (
        <div>
            <ul style={{listStyle: 'none'}}>
                {types.map((item, index) => {
                    if (item === props.typeContent) {
                        return <li key={index}>
                            <p>{item}</p>
                        </li>
                    } else {
                        return <li key={index} onClick={() => props.setTypeContent(item)}>
                            <p style={{opacity: 0.6}}>{item}</p>
                        </li>
                    }
                })}
            </ul>
        </div>
    )
}

export default TypeContent