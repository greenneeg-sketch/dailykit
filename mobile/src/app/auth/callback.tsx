import React,{useEffect} from 'react';
import {ActivityIndicator} from 'react-native';
import {router,useLocalSearchParams} from 'expo-router';
import {completeOAuth} from '../../auth';
export default function Callback(){const {code}=useLocalSearchParams<{code?:string}>();useEffect(()=>{let live=true;(async()=>{if(code)await completeOAuth(code);if(live)router.replace({pathname:'/portal',params:{page:'account'}})})().catch(()=>router.replace('/'));return()=>{live=false}},[code]);return <ActivityIndicator/>}
