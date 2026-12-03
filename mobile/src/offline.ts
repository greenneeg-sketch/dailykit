/* eslint-disable @typescript-eslint/no-require-imports -- Optional native modules are absent in Expo Go. */
import * as Crypto from 'expo-crypto';
import * as FS from 'expo-file-system/legacy';
import Constants from 'expo-constants';
import {Platform} from 'react-native';
import {unzipSync} from 'fflate';
import {fromByteArray,toByteArray} from 'base64-js';
import manifest from './offline-manifest.json';
import type StaticServer from '@dr.pogodin/react-native-static-server';
let current:StaticServer|null=null,pending:Promise<string>|null=null;
export const hasLocalRuntime=Platform.OS!=='web'&&Constants.executionEnvironment!=='storeClient';
export async function startOffline(onProgress:(done:number,total:number)=>void):Promise<string>{
 if(!hasLocalRuntime)throw Error('DEVELOPMENT_BUILD_REQUIRED');
 if(current)return current.start();if(pending)return pending;
 pending=(async()=>{const base=FS.documentDirectory;if(!base)throw Error('FILES');const folder=base+'offline-'+manifest.digest.slice(0,12)+'/',marker=folder+'READY';
 if(!(await FS.getInfoAsync(marker)).exists){const nativeFiles=require('@dr.pogodin/react-native-fs') as typeof import('@dr.pogodin/react-native-fs');const encoded=Platform.OS==='android'?await nativeFiles.readFileAssets('offline_tools.zip','base64'):await nativeFiles.readFile(nativeFiles.MainBundlePath+'/offline_tools.zip','base64');const bytes=toByteArray(encoded);const hash=new Uint8Array(await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256,new Uint8Array(bytes))).reduce((s,v)=>s+v.toString(16).padStart(2,'0'),'');if(hash!==manifest.digest)throw Error('ASSET_MISMATCH');const files=unzipSync(bytes);await FS.makeDirectoryAsync(folder,{intermediates:true});let done=0;const names=Object.keys(files);for(const name of names){if(name.startsWith('/')||name.split('/').includes('..')||name.includes('\\'))throw Error('PATH');const target=folder+name;await FS.makeDirectoryAsync(target.slice(0,target.lastIndexOf('/')),{intermediates:true});await FS.writeAsStringAsync(target,fromByteArray(files[name]),{encoding:FS.EncodingType.Base64});onProgress(++done,names.length);}await FS.writeAsStringAsync(marker,manifest.digest);}
 const Server=require('@dr.pogodin/react-native-static-server').default as typeof StaticServer;
 current=new Server({fileDir:decodeURIComponent(folder.replace(/^file:\/\//,'')),hostname:'127.0.0.1',port:0,stopInBackground:30000,extraConfig:'mimetype.assign = (".html" => "text/html; charset=utf-8", ".css" => "text/css", ".js" => "application/javascript", ".mjs" => "application/javascript", ".json" => "application/json", ".svg" => "image/svg+xml", ".png" => "image/png", ".jpg" => "image/jpeg", ".wasm" => "application/wasm", ".pdf" => "application/pdf", ".bcmap" => "application/octet-stream", ".ttf" => "font/ttf", ".txt" => "text/plain; charset=utf-8")'});return current.start();})();
 try{return await pending;}catch(e){current=null;throw e;}finally{pending=null;}
}
export const stopOffline=async()=>{await current?.stop();current=null;};
