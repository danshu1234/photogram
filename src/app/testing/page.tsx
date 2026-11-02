'use client'

import { ChangeEvent, FC, useEffect, useRef, useState, useCallback } from "react"
import Peer, { DataConnection, MediaConnection, PeerConnectOption } from 'peerjs';
import JSZip from "jszip";
import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';
import { QRCodeSVG } from "qrcode.react";
import { Wheel } from 'react-custom-roulette';
import useCounterStore from './useCounterStore'
import Link from 'next/link';
import * as XLSX from 'xlsx'
import { signIn } from 'next-auth/react'
import { useSession } from 'next-auth/react'
import { gql } from '@apollo/client'
import { useLazyQuery, useQuery } from '@apollo/client/react'
import ReactCrop, { Crop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { Marker, Popup, useMapEvent, useMapEvents, useMap, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import dynamic from 'next/dynamic'
import { useReactMediaRecorder } from "react-media-recorder";
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-routing-machine';

interface User{
    name: string;
    age: number;
    id: string;
}

interface UsersDisplayProps{
    users: User[];
    higlightUser: string;
    setHiglightUser: Function;
}

// const UsersDisplay: FC <UsersDisplayProps> = (props) => {
//     return (
//         <div>
//             <ul style={{listStyle: 'none'}}>
//                 {props.users.map((item, index) => {
//                     return <li key={index}>
//                         {props.higlightUser === item.id ? <div style={{width: 100, height: 100, backgroundColor: 'gray'}}>
//                             <p>{item.name}</p>
//                             <p>{item.age}</p>
//                         </div> : <div style={{width: 100, height: 100}} onClick={() => props.setHiglightUser(item.id)}>
//                             <p>{item.name}</p>
//                             <p>{item.age}</p>
//                         </div>} 
//                     </li>
//                 })}
//             </ul>
//         </div>
//     )
// }

    function RoutingMachine({
        from,
        to,
        }: {
            from: [number, number];
            to: [number, number];
        }) {
        
        const map = useMap();

  useEffect(() => {
    const control = L.Routing.control({
      waypoints: [L.latLng(...from), L.latLng(...to)],
      lineOptions: {
        styles: [{ color: '#2563eb', weight: 5, opacity: 0.8 }],
        extendToWaypoints: true,
        missingRouteTolerance: 250,
      },
      addWaypoints: false,        
      routeWhileDragging: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,    
      showAlternatives: false,
    } as any).addTo(map);

    return () => {
        map.removeControl(control);
    };
    }, [map, from, to]);

    return null;
    }

    const MapContainer = dynamic(
        () => import('react-leaflet').then(mod => mod.MapContainer),
        { ssr: false }
    )

    const TileLayer = dynamic(
        () => import('react-leaflet').then(mod => mod.TileLayer),
        { ssr: false }
    )

    function ClickCatcher({
        onClick,
    }: {
        onClick: (lat: number, lng: number) => void;
    }) {
        useMapEvents({
            click(e) {
                onClick(e.latlng.lat, e.latlng.lng);
            },
        });
        return null;
    }

    const MapRef: FC<{ mapRef: React.RefObject<LeafletMap | null> }> = ({ mapRef }) => {
        mapRef.current = useMap();
        return null;
    };

const Testing: FC = () => {

    const img = 'https://i.pinimg.com/736x/23/f4/8e/23f48e756b6a8ad3f8e9e5d271c0472e.jpg'

    const [rotateImg, setRotateImg] = useState <number> (0)

    return (
        <div>
            <img src={img} style={{width: 200, height: 200, transform: `rotate(${rotateImg}deg)`}}/>
            <button onClick={() => setRotateImg(rotateImg + 90)}>Повернуть</button>
        </div>
    )
}


export default Testing

