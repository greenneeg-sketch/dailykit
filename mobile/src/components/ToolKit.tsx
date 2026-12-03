import { router,useFocusEffect,useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ScrollView, StyleSheet, useColorScheme, ActivityIndicator, Alert, BackHandler, Share, AppState } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import * as WebBrowser from 'expo-web-browser';
import * as Clipboard from 'expo-clipboard';
import * as Network from 'expo-network';
import * as Linking from 'expo-linking';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import tools, { Tool, ONLINE_TOOLS, cleanIds, filterTools, toolDeepLink } from '../catalog';
import { downloadBridge, listSaved, shareSaved, removeSaved, receiveExport, cancelExport, SavedFile } from '../download';
import { startOffline, hasLocalRuntime } from '../offline';
import manifest from '../offline-manifest.json';
type Tab = 'all' | 'saved' | 'recent' | 'files' | 'settings';
type Theme = 'system' | 'light' | 'dark';
function ActionButton({ title, onPress, primary = false, colors }: {
    title: string;
    onPress: () => void;
    primary?: boolean;
    colors: {
        surface: string;
        line: string;
        ink: string;
    };
}) { return <Pressable accessibilityRole="button" onPress={onPress} style={[s.button, { backgroundColor: primary ? '#315fcf' : colors.surface, borderColor: colors.line }]}><Text style={{ color: primary ? 'white' : colors.ink, fontWeight: '600' }}>{title}</Text></Pressable>; }
function Kit() {
    const route=useLocalSearchParams<{id?:string}>();
    const system = useColorScheme();
    const [theme, setTheme] = useState<Theme>('system'), [lang, setLang] = useState<'ko' | 'en'>(Intl.DateTimeFormat().resolvedOptions().locale.startsWith('ko') ? 'ko' : 'en');
    const [tab, setTab] = useState<Tab>('all'), [query, setQuery] = useState(''), [category, setCategory] = useState('all'), [offlineOnly, setOfflineOnly] = useState(false);
    const [favorites, setFavorites] = useState<string[]>([]), [recent, setRecent] = useState<string[]>([]), [toolState, setToolState] = useState<Record<string, string>>({}), [files, setFiles] = useState<SavedFile[]>([]);
    const [ready, setReady] = useState(false), [active, setActive] = useState<Tool | null>(null), [online, setOnline] = useState(true), [origin, setOrigin] = useState<string | null>(null), [runtimeError, setRuntimeError] = useState(false), [progress, setProgress] = useState(0), [webError, setWebError] = useState(false), [canGoBack, setCanGoBack] = useState(false), [exporting, setExporting] = useState(false), [fullscreen, setFullscreen] = useState(false);
    const web = useRef<WebView>(null), dark = theme === 'dark' || theme === 'system' && system === 'dark';
    useFocusEffect(React.useCallback(()=>{AsyncStorage.getItem('dailykit-favorites').then(v=>{if(v)setFavorites(cleanIds(JSON.parse(v)))}).catch(()=>{});},[]));
    const c = dark ? { bg: '#101722', surface: '#1b2534', ink: '#f0f4fb', muted: '#a9b7cc', line: '#2c3a4f', accent: '#adc6ff', tint: '#273b5c' } : { bg: '#f5f7fc', surface: '#fff', ink: '#18253d', muted: '#64748b', line: '#e6ebf3', accent: '#3664dc', tint: '#eaf0ff' };
    const T = (a: string, b: string) => lang === 'ko' ? a : b, name = (t: Tool) => lang === 'ko' ? t.ko : t.en, desc = (t: Tool) => lang === 'ko' ? t.descriptionKo : t.descriptionEn;
    const brand = T('하루도구', 'DailyKit');
    const tile = (t: Tool) => t.categoryEn.startsWith('Time') ? { glyph: '◷', color: '#4771db', bg: '#eaf0ff' } : t.categoryEn === 'Image tools' ? { glyph: '▧', color: '#8b5bc2', bg: '#f3ebff' } : t.categoryEn === 'Text tools' ? { glyph: 'Aa', color: '#168475', bg: '#e5f5ef' } : t.categoryEn === 'Money & markets' ? { glyph: '↗', color: '#b77818', bg: '#fff3dd' } : t.categoryEn === 'Random picks' ? { glyph: '✦', color: '#c4587e', bg: '#ffedf3' } : { glyph: '＋', color: '#447bb1', bg: '#eaf3fb' };
    const prepare = () => { setRuntimeError(false); startOffline((done, total) => setProgress(Math.round(done / total * 100))).then(setOrigin).catch(() => setRuntimeError(true)); };
    useEffect(() => { AsyncStorage.multiGet(['dailykit-favorites', 'dailykit-recent', 'dailykit-theme', 'dailykit-language', 'dailykit-tool-state']).then(rows => { const m = Object.fromEntries(rows); try {
        setFavorites(cleanIds(JSON.parse(m['dailykit-favorites'] || '[]')));
        setRecent(cleanIds(JSON.parse(m['dailykit-recent'] || '[]')));
        const state = JSON.parse(m['dailykit-tool-state'] || '{}');
        if (state && typeof state === 'object' && !Array.isArray(state))
            setToolState(state);
    }
    catch { } if (['system', 'light', 'dark'].includes(m['dailykit-theme'] || ''))
        setTheme(m['dailykit-theme'] as Theme); if (['ko', 'en'].includes(m['dailykit-language'] || ''))
        setLang(m['dailykit-language'] as 'ko' | 'en'); }).catch(() => { }).finally(() => setReady(true)); listSaved().then(setFiles); }, []);
    useEffect(() => { if (!ready)
        return; AsyncStorage.multiSet([['dailykit-favorites', JSON.stringify(favorites)], ['dailykit-recent', JSON.stringify(recent)], ['dailykit-theme', theme], ['dailykit-language', lang], ['dailykit-tool-state', JSON.stringify(toolState)]]).catch(() => { }); }, [ready, favorites, recent, theme, lang, toolState]);
    useEffect(() => { if (ready && hasLocalRuntime)
        startOffline((done, total) => setProgress(Math.round(done / total * 100))).then(setOrigin).catch(() => setRuntimeError(true)); }, [ready]);
    useEffect(() => { const update = (state: Network.NetworkState) => setOnline(state.isConnected !== false && state.isInternetReachable !== false); Network.getNetworkStateAsync().then(update).catch(() => { }); const listener = Network.addNetworkStateListener(update); return () => listener.remove(); }, []);
    const source = useMemo(() => active ? { uri: hasLocalRuntime && origin ? `${origin}/app-tools/${lang === 'en' ? 'en/' : ''}${active.id}/` : `https://dailykit.site/app-tools/${lang === 'en' ? 'en/' : ''}${active.id}/` } : undefined, [active, origin, lang]);
    useEffect(() => { if (active)
        web.current?.injectJavaScript(`window.HaruNativeUpdate&&window.HaruNativeUpdate(${JSON.stringify({ online, theme: dark ? 'dark' : 'light' })});true;`); }, [active, online, dark]);
    useEffect(() => { if (!active)
        return; activateKeepAwakeAsync('dailykit-tool').catch(() => { }); const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (fullscreen) {
        web.current?.injectJavaScript('document.exitFullscreen&&document.exitFullscreen();true;');
        return true;
    } if (exporting)
        return true; if (canGoBack)
        web.current?.goBack();
    else
        setActive(null); return true; }); return () => { sub.remove(); deactivateKeepAwake('dailykit-tool').catch(() => { }); }; }, [active, canGoBack, exporting, fullscreen]);
    useEffect(() => { const listener = AppState.addEventListener('change', state => { if (state === 'active' && hasLocalRuntime && ready)
        startOffline(() => { }).then(setOrigin).catch(() => setRuntimeError(true)); }); return () => listener.remove(); }, [ready]);
    useEffect(() => { const openUrl = (url: string) => { const t = toolDeepLink(url); if (t) {
        setActive(t);
        setWebError(false);
        setRecent(r => [t.id, ...r.filter(id => id !== t.id)].slice(0, 20));
    } }; const sub = Linking.addEventListener('url', e => openUrl(e.url)); Linking.getInitialURL().then(u => { if (u)
        openUrl(u); }); return () => sub.remove(); }, []);
    useFocusEffect(React.useCallback(()=>{const t=tools.find(x=>x.id===route.id);if(t){setActive(t);setWebError(false);}},[route.id]));
    const categories = useMemo(() => [...new Set(tools.map(t => lang === 'ko' ? t.categoryKo : t.categoryEn))], [lang]);
    const visible = useMemo(() => filterTools(query, category, lang, tab === 'saved' ? 'saved' : tab === 'recent' ? 'recent' : 'all', favorites, recent, offlineOnly), [query, category, lang, tab, favorites, recent, offlineOnly]);
    const open = (t: Tool) => { setRecent(r => [t.id, ...r.filter(id => id !== t.id)].slice(0, 20)); setActive(t); setFullscreen(false); setWebError(false); setCanGoBack(false); };
    const star = (id: string) => setFavorites(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
    const shareLink = () => { if (active && !['licenses', 'privacy'].includes(active.id))
        Share.share({ message: `${name(active)} · ${brand}\nhttps://dailykit.site/${lang === 'en' ? 'en/' : ''}${active.id}/` }).catch(() => { }); };
    const requestResult = () => web.current?.injectJavaScript(`(()=>{const list=[...document.querySelectorAll('#workspace .result,#workspace #lunarResult,#workspace #compoundTable,#workspace #morseResult,#workspace #spellOutput,#workspace .text-diff,#workspace .metadata-output')];const text=list.map(el=>el.value||el.innerText||'').filter(Boolean).join('\\n\\n').slice(0,20000);window.ReactNativeWebView.postMessage(JSON.stringify({type:'share-result',text}));})();true;`);
    const handleMessage = async (message: string, url: string) => {
        try {
            const u = new URL(url);
            if (u.origin !== origin && u.origin !== 'https://dailykit.site')
                return;
            const d = JSON.parse(message);
            if (d.type === 'runtime-ready') {
                const state = { ...toolState, 'haru-favorites': JSON.stringify(favorites), 'haru-recent': JSON.stringify(recent) };
                web.current?.injectJavaScript(`window.HaruNativeBoot(${JSON.stringify({ state, online, theme: dark ? 'dark' : 'light' })});true;`);
            }
            else if (d.type === 'fullscreen' && typeof d.enabled === 'boolean')
                setFullscreen(d.enabled);
            else if (d.type === 'runtime-error')
                setWebError(true);
            else if (d.type === 'tool-state' && ['haru-favorites', 'haru-checklist', 'haru-fx-cache'].includes(d.key) && typeof d.value === 'string' && d.value.length <= 200000) {
                JSON.parse(d.value);
                if (d.key === 'haru-favorites')
                    setFavorites(cleanIds(JSON.parse(d.value)));
                else
                    setToolState(v => ({ ...v, [d.key]: d.value }));
            }
            else if (d.type === 'copy' && typeof d.text === 'string' && d.text.length <= 200000)
                await Clipboard.setStringAsync(d.text);
            else if (d.type === 'share-result' && typeof d.text === 'string') {
                if (!d.text.trim())
                    Alert.alert(T('결과가 없어요', 'No result'), T('계산이나 변환을 먼저 실행해 주세요. 파일 결과는 도구의 저장 버튼을 사용하세요.', 'Run the tool first. For file output, use the tool’s save button.'));
                else
                    await Share.share({ message: `${active ? name(active) : brand}\n${d.text}\n\n${brand} · dailykit.site` });
            }
            else if (['export-start', 'export-chunk', 'export-end'].includes(d.type)) {
                setExporting(true);
                try {
                    const result = await receiveExport(d);
                    web.current?.injectJavaScript(`window.HaruExportAck(${JSON.stringify(d.id)},${result.index});true;`);
                    if (result.saved) {
                        setExporting(false);
                        setFiles(await listSaved());
                        const item = result.saved;
                        Alert.alert(T('앱 보관함에 저장했어요', 'Saved to app files'), item.name, [{ text: T('완료', 'Done') }, { text: T('공유·파일에 저장', 'Share / save to Files'), onPress: () => shareSaved(item).catch(() => Alert.alert(T('공유 실패', 'Share failed'))) }]);
                    }
                }
                catch {
                    await cancelExport(d.id);
                    setExporting(false);
                    const index = d.type === 'export-start' ? -1 : d.index;
                    web.current?.injectJavaScript(`window.HaruExportAck(${JSON.stringify(d.id)},${Number.isInteger(index) ? index : -1},'ERROR');true;`);
                }
            }
            else if (d.type === 'export-error') {
                await cancelExport(d.id);
                setExporting(false);
                Alert.alert(T('저장 실패', 'Save failed'), T('파일 크기(최대 100MB)와 기기의 여유 공간을 확인하세요.', 'Check the 100MB file limit and available storage.'));
            }
        }
        catch { }
    };
    const canNavigate = (url: string) => { try {
        if (url === 'about:blank' || url.startsWith('blob:'))
            return true;
        const u = new URL(url);
        if (u.origin === origin || u.origin === 'https://dailykit.site') {
            const id = u.pathname.split('/').filter(Boolean).at(-1), t = tools.find(t => t.id === id);
            if (t && active?.id !== t.id) {
                open(t);
                return false;
            }
            if (u.pathname.startsWith('/app-tools/') || u.origin === origin && u.pathname.startsWith('/vendor/'))
                return true;
        }
        if (u.protocol === 'https:')
            WebBrowser.openBrowserAsync(url);
        return false;
    }
    catch {
        return false;
    } };
    if (!ready)
        return <SafeAreaView style={[s.screen, { backgroundColor: c.bg }]}><ActivityIndicator color={c.accent}/></SafeAreaView>;
    if (active)
        return <SafeAreaView style={[s.screen, { backgroundColor: c.bg }]}><StatusBar hidden={fullscreen} style={dark ? 'light' : 'dark'}/>{!fullscreen && <><View style={[s.toolBar, { borderColor: c.line }]}>{<ActionButton title={T('‹ 도구', '‹ Tools')} onPress={() => { if (!exporting)
                setActive(null); }} colors={c}/>}<Text numberOfLines={1} style={{ flex: 1, color: c.ink, fontWeight: '700' }}>{name(active)}</Text><Pressable accessibilityRole="button" accessibilityLabel={T('즐겨찾기 변경', 'Toggle favorite')} onPress={() => star(active.id)} disabled={['licenses', 'privacy'].includes(active.id)} style={[s.star, { opacity: ['licenses', 'privacy'].includes(active.id) ? 0 : 1 }]}><Text style={{ fontSize: 25, color: c.accent }}>{favorites.includes(active.id) ? '★' : '☆'}</Text></Pressable></View>
 <View style={[s.status, { backgroundColor: c.tint }]}><Text style={{ color: c.ink, fontSize: 12 }}>{!hasLocalRuntime ? T('Expo Go 온라인 미리보기', 'Expo Go online preview') : ONLINE_TOOLS.has(active.id) ? T('최신 시세에는 인터넷이 필요해요', 'Current market data needs internet') : T('앱 내장 · 오프라인 실행', 'Built in · offline ready')}{!online ? ' · ' + T('인터넷 연결 없음', 'No internet') : ''}</Text></View></>}
 {fullscreen && <ActionButton title={T('전체화면 종료', 'Exit full screen')} onPress={() => web.current?.injectJavaScript('document.exitFullscreen&&document.exitFullscreen();true;')} colors={c}/>}
 {exporting && <Text accessibilityLiveRegion="polite" style={{ padding: 10, color: c.ink }}>{T('파일을 앱에 저장하는 중…', 'Saving file to app…')}</Text>}
 {hasLocalRuntime && !origin ? <View style={s.center}><ActivityIndicator color={c.accent}/><Text style={{ color: c.ink }}>{runtimeError ? T('내장 도구 준비에 실패했어요.', 'Could not prepare built-in tools.') : T(`내장 도구 준비 중 ${progress}%`, `Preparing tools ${progress}%`)}</Text>{runtimeError && <ActionButton title={T('다시 준비', 'Retry')} onPress={prepare} colors={c}/>}</View> : webError ? <View style={s.center}><Text style={{ color: c.ink }}>{T('도구를 불러오지 못했어요.', 'Could not load the tool.')}</Text>{<ActionButton title={T('다시 시도', 'Retry')} onPress={() => { setWebError(false); }} colors={c}/>}{<ActionButton title={T('브라우저에서 열기', 'Open in browser')} onPress={() => WebBrowser.openBrowserAsync(`https://dailykit.site/${lang === 'en' ? 'en/' : ''}${active.id}/`)} colors={c}/>}</View> : <WebView ref={web} key={source?.uri} source={source!} style={{ backgroundColor: c.bg }} startInLoadingState renderLoading={() => <ActivityIndicator color={c.accent}/>} javaScriptEnabled domStorageEnabled originWhitelist={['http://127.0.0.1:*', 'https://dailykit.site', 'about:blank']} mixedContentMode="never" injectedJavaScriptBeforeContentLoaded={`try{localStorage.setItem('haru-theme',${JSON.stringify(theme)});}catch{}true;`} injectedJavaScript={`document.documentElement.dataset.theme=${JSON.stringify(dark ? 'dark' : 'light')};document.documentElement.style.colorScheme=${JSON.stringify(dark ? 'dark' : 'light')};` + downloadBridge} onError={() => setWebError(true)} onHttpError={e => { if (e.nativeEvent.statusCode >= 400)
            setWebError(true); }} onNavigationStateChange={v => setCanGoBack(v.canGoBack)} onShouldStartLoadWithRequest={r => canNavigate(r.url)} onMessage={e => handleMessage(e.nativeEvent.data, e.nativeEvent.url)}/>}
 {!['licenses', 'privacy'].includes(active.id) && !fullscreen && <View style={[s.actions, { backgroundColor: c.surface, borderColor: c.line }]}>{<ActionButton title={T('결과 공유', 'Share result')} onPress={requestResult} colors={c}/>}{<ActionButton title={T('도구 링크', 'Tool link')} onPress={shareLink} colors={c}/>}</View>}</SafeAreaView>;
    return <SafeAreaView style={[s.screen, { backgroundColor: c.bg }]}><StatusBar style={dark ? 'light' : 'dark'}/><View style={s.header}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}><View style={s.brandMark}><Text style={s.brandGlyph}>✦</Text></View><View style={{ flex: 1 }}><Text style={[s.title, { color: c.ink }]}>{brand}</Text><Text style={{ color: c.muted, fontSize: 12, marginTop: 3 }}>{T('매일의 작은 일을 더 쉽게', 'Small tools. Easier days.')}</Text></View></View><Pressable accessibilityRole="button" accessibilityLabel={T('영어로 변경', 'Switch to Korean')} onPress={() => { setLang(lang === 'ko' ? 'en' : 'ko'); setCategory('all'); }} style={[s.language, { backgroundColor: c.surface, borderColor: c.line }]}><Text style={{ color: c.ink, fontWeight: '700', fontSize: 12 }}>{lang === 'ko' ? 'EN' : '한국어'}</Text></Pressable></View>
 {!hasLocalRuntime && <View style={[s.status, { backgroundColor: c.tint }]}><Text style={{ color: c.ink, fontSize: 12 }}>{T('Expo Go는 온라인 미리보기입니다. 오프라인 실행은 전용 빌드에서 확인하세요.', 'Expo Go is an online preview. Test offline execution in a dedicated build.')}</Text></View>}
 {tab === 'settings' ? <ScrollView contentContainerStyle={s.content}><Text style={[s.heading, { color: c.ink }]}>{T('설정', 'Settings')}</Text><Text style={{ color: c.muted }}>{T('도구는 가입 없이 사용할 수 있어요. 계정에서 출석·GP·하트와 회원 게임 기록을 이어갈 수 있습니다.', 'Tools work without an account. Sign in for check-ins, GP, hearts and member game records.')}</Text><Text style={{ color: c.ink, fontWeight: '600' }}>{T('화면 모드', 'Appearance')}</Text><View style={s.row}>{(['system', 'light', 'dark'] as Theme[]).map((v, i) => <Pressable key={v} onPress={() => setTheme(v)} style={[s.chip, { backgroundColor: theme === v ? c.tint : c.surface, borderColor: c.line }]}><Text style={{ color: c.ink }}>{[T('기기 설정', 'System'), T('밝게', 'Light'), T('어둡게', 'Dark')][i]}</Text></Pressable>)}</View><Text style={{ color: c.ink }}>{T('내장 도구 패키지', 'Built-in tools')}: {(manifest.archiveBytes / 1048576).toFixed(1)} MB · {origin ? T('준비 완료', 'Ready') : hasLocalRuntime ? `${progress}%` : T('전용 빌드 필요', 'Development build required')}</Text><Text style={{ color: c.muted }}>{T('Expo Go에서는 온라인 미리보기입니다. 첫 실행부터 오프라인으로 쓰려면 전용 앱 빌드를 설치하세요. 환율·금·코인 최신 시세는 인터넷이 필요합니다.', 'Expo Go is an online preview. Install a dedicated build for offline use from first launch. Current exchange, gold and crypto data needs internet.')}</Text><Text style={{ color: c.muted }}>{T('도구가 열려 있는 동안 화면 꺼짐을 방지합니다. 잠금·백그라운드 알람은 보장하지 않습니다. 앱 삭제 전 중요한 결과는 공유 메뉴로 파일 앱 등에 저장하세요.', 'The screen stays awake while a tool is open. Background or lock-screen alarms are not guaranteed. Save important outputs outside the app before uninstalling.')}</Text>{<ActionButton title={T('내 계정 · 출석 · GP', 'My account · Check-in · GP')} onPress={() => router.push({ pathname: '/portal', params: { page: 'account', lang } })} colors={c}/>}{<ActionButton title={T('게임 · 회원 순위표', 'Games · Member rankings')} onPress={() => router.push({ pathname: '/games', params: { lang } })} colors={c}/>}{<ActionButton title={T('최근 사용 기록 지우기', 'Clear recent history')} onPress={() => Alert.alert(T('최근 기록 삭제', 'Clear recent history'), T('즐겨찾기는 유지됩니다.', 'Favorites are kept.'), [{ text: T('취소', 'Cancel'), style: 'cancel' }, { text: T('지우기', 'Clear'), onPress: () => setRecent([]) }])} colors={c}/>}{<ActionButton title={T('오픈소스 안내', 'Open-source notices')} onPress={() => { setActive({ id: 'licenses', ko: '오픈소스 안내', en: 'Open-source notices', categoryKo: '안내', categoryEn: 'Help', descriptionKo: '', descriptionEn: '' }); setWebError(false); }} colors={c}/>}{<ActionButton title={T('개인정보 안내', 'Privacy')} onPress={() => { setActive({ id: 'privacy', ko: '개인정보 안내', en: 'Privacy', categoryKo: '안내', categoryEn: 'Help', descriptionKo: '', descriptionEn: '' }); setWebError(false); }} colors={c}/>}</ScrollView>
            : tab === 'files' ? <FlatList data={files} keyExtractor={f => f.id} contentContainerStyle={s.content} ListEmptyComponent={<Text style={{ color: c.muted }}>{T('저장한 결과가 없어요. 도구의 저장 버튼으로 파일을 만들면 여기에 보관됩니다.', 'No saved output yet. Use a tool’s save button to keep files here.')}</Text>} renderItem={({ item }) => <View style={[s.file, { backgroundColor: c.surface, borderColor: c.line }]}><Text style={{ color: c.ink, fontWeight: '700' }}>{item.name}</Text><Text style={{ color: c.muted, fontSize: 12 }}>{(item.size / 1024).toFixed(0)} KB · {new Date(item.created).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US')}</Text><View style={s.row}>{<ActionButton title={T('공유·파일에 저장', 'Share / save to Files')} onPress={() => shareSaved(item).catch(() => Alert.alert(T('공유 실패', 'Share failed')))} colors={c}/>}{<ActionButton title={T('삭제', 'Delete')} onPress={() => Alert.alert(T('앱 파일 삭제', 'Delete app file'), T('이 앱의 복사본을 삭제할까요?', 'Delete this app’s copy?'), [{ text: T('취소', 'Cancel'), style: 'cancel' }, { text: T('삭제', 'Delete'), style: 'destructive', onPress: () => removeSaved(item).then(() => listSaved()).then(setFiles) }])} colors={c}/>}</View></View>}/>
                : <><View style={{ paddingHorizontal: 20, gap: 12 }}><View style={[s.intro, { backgroundColor: c.tint }]}><View style={{ flex: 1, gap: 5 }}><Text style={{ color: c.ink, fontSize: 19, fontWeight: '800' }}>{tab === 'saved' ? T('나만의 도구 모음', 'Your favorite tools') : tab === 'recent' ? T('다시 찾는 도구', 'Pick up where you left off') : T('오늘, 무엇을 도와줄까요?', 'What can we help with today?')}</Text><Text style={{ color: c.muted, fontSize: 12, lineHeight: 19 }}>{T('계산부터 파일 변환까지, 한곳에서', 'From calculations to file conversion, in one place')}</Text></View><View style={[s.countBadge, { backgroundColor: c.surface }]}><Text style={{ color: c.accent, fontWeight: '800', fontSize: 20 }}>{manifest.offlineToolCount}</Text><Text style={{ color: c.muted, fontSize: 10 }}>{T('오프라인', 'offline')}</Text></View></View><View style={[s.row, { marginVertical: 12 }]}>{<ActionButton title={T('🎮 게임 · 순위', '🎮 Games · Rankings')} onPress={() => router.push({ pathname: '/games', params: { lang } })} colors={c}/>}{<ActionButton title={T('내 계정 · 출석', 'Account · Check-in')} onPress={() => router.push({ pathname: '/portal', params: { page: 'account', lang } })} colors={c}/>}</View><TextInput accessibilityLabel={T('도구 검색', 'Search tools')} value={query} onChangeText={setQuery} placeholder={T('⌕  어떤 도구를 찾으세요?', '⌕  Find a tool…')} placeholderTextColor={c.muted} style={[s.input, { backgroundColor: c.surface, color: c.ink, borderColor: c.line }]}/><View style={s.row}><Pressable accessibilityRole="switch" accessibilityState={{ checked: offlineOnly }} onPress={() => setOfflineOnly(v => !v)} style={[s.chip, { backgroundColor: offlineOnly ? c.tint : c.surface, borderColor: c.line }]}><Text style={{ color: c.accent }}>{offlineOnly ? '✓ ' : ''}{T('오프라인 도구만', 'Offline tools only')}</Text></Pressable><Text style={{ color: c.muted, alignSelf: 'center' }}>{visible.length} {T('개', 'tools')}</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>{['all', ...categories].map(v => <Pressable key={v} onPress={() => setCategory(v)} style={[s.chip, { backgroundColor: category === v ? c.accent : c.surface, borderColor: c.line }]}><Text style={{ color: category === v ? (dark ? '#14213b' : '#fff') : c.muted, fontWeight: '600' }}>{v === 'all' ? T('전체', 'All') : v}</Text></Pressable>)}</ScrollView></View><FlatList data={visible} keyExtractor={t => t.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 10 }} ListEmptyComponent={<Text style={{ color: c.muted, padding: 20 }}>{T('조건에 맞는 도구가 없어요.', 'No tools match these filters.')}</Text>} renderItem={({ item: t }) => { const icon = tile(t); return <View style={[s.card, { backgroundColor: c.surface, borderColor: c.line }]}><Pressable accessibilityRole="button" onPress={() => open(t)} style={({ pressed }) => [s.cardBody, { opacity: pressed ? .72 : 1 }]}><View style={[s.toolIcon, { backgroundColor: dark ? c.tint : icon.bg }]}><Text style={{ fontSize: icon.glyph === 'Aa' ? 19 : 27, fontWeight: '700', color: dark ? c.accent : icon.color }}>{icon.glyph}</Text></View><View style={{ flex: 1, gap: 5 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}><Text style={{ color: c.ink, fontSize: 16, fontWeight: '700' }}>{name(t)}</Text></View><Text numberOfLines={2} style={{ color: c.muted, fontSize: 12, lineHeight: 19 }}>{desc(t)}</Text><Text style={{ color: ONLINE_TOOLS.has(t.id) ? c.muted : c.accent, fontSize: 10, fontWeight: '600' }}>{ONLINE_TOOLS.has(t.id) ? T('시세 · 인터넷 필요', 'Markets · online') : T('기기에 내장 · 오프라인', 'Built in · offline')}</Text></View></Pressable><Pressable accessibilityRole="button" accessibilityLabel={name(t) + ' ' + T('즐겨찾기', 'favorite')} accessibilityState={{ selected: favorites.includes(t.id) }} onPress={() => star(t.id)} style={s.star}><Text style={{ fontSize: 23, color: favorites.includes(t.id) ? c.accent : c.muted }}>{favorites.includes(t.id) ? '★' : '☆'}</Text></Pressable></View>; }}/></>}
 <View style={[s.tabs, { backgroundColor: c.surface, borderColor: c.line }]}>{(['all', 'saved', 'recent', 'files', 'settings'] as Tab[]).map((v, i) => <Pressable key={v} accessibilityRole="tab" accessibilityState={{ selected: tab === v }} onPress={() => { setTab(v); setCategory('all'); setQuery(''); if (v === 'files')
        listSaved().then(setFiles); }} style={[s.tab, { backgroundColor: tab === v ? c.tint : 'transparent' }]}><Text style={{ fontSize: 19, color: tab === v ? c.accent : c.muted }}>{['▦', '☆', '◷', '▤', '⚙'][i]}</Text><Text style={{ fontSize: 11, color: tab === v ? c.accent : c.muted, fontWeight: '600' }}>{[T('도구', 'Tools'), T('즐겨찾기', 'Saved'), T('최근', 'Recent'), T('보관함', 'Files'), T('설정', 'Settings')][i]}</Text></Pressable>)}</View></SafeAreaView>;
}
export default function App() { return <SafeAreaProvider><Kit /></SafeAreaProvider>; }
const s = StyleSheet.create({ screen: { flex: 1 }, brandMark: { width: 43, height: 43, borderRadius: 15, backgroundColor: '#3664dc', alignItems: 'center', justifyContent: 'center' }, brandGlyph: { color: '#fff', fontSize: 27 }, language: { minWidth: 44, minHeight: 44, padding: 12, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }, intro: { padding: 17, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 10 }, countBadge: { padding: 10, minWidth: 61, borderRadius: 16, alignItems: 'center', gap: 2 }, cardBody: { flex: 1, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 13 }, toolIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, title: { fontSize: 25, fontWeight: '800', letterSpacing: -.7 }, heading: { fontSize: 23, fontWeight: '700' }, input: { borderWidth: 1, borderRadius: 17, padding: 16, fontSize: 16, minHeight: 50 }, row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' }, chip: { borderWidth: 1, borderRadius: 22, paddingHorizontal: 15, paddingVertical: 11, minHeight: 44 }, card: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 20, shadowColor: '#23395b', shadowOpacity: .035, shadowOffset: { width: 0, height: 3 }, shadowRadius: 9, elevation: 1 }, star: { height: 48, width: 48, justifyContent: 'center', alignItems: 'center' }, tabs: { flexDirection: 'row', borderTopWidth: 1, padding: 8, gap: 3 }, tab: { flex: 1, borderRadius: 16, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 4 }, button: { borderWidth: 1, borderColor: 'transparent', borderRadius: 10, padding: 12, minHeight: 44, alignItems: 'center' }, toolBar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderBottomWidth: 1 }, status: { padding: 8 }, actions: { padding: 8, borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-evenly' }, center: { flex: 1, padding: 24, gap: 16, justifyContent: 'center', alignItems: 'center' }, content: { padding: 20, gap: 16 }, file: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 12 } });
