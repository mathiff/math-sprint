import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { AuthCredential, GoogleAuthProvider } from 'firebase/auth';

export const PUBLIC_APP_BASE_URL = 'https://mathiff.github.io/math-sprint/';

/** 是否執行於 Capacitor 原生行動 App（Android / iOS） */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getNativePlatform(): 'android' | 'ios' | 'web' {
  try {
    const p = Capacitor.getPlatform();
    if (p === 'android' || p === 'ios') return p;
    return 'web';
  } catch {
    return 'web';
  }
}

/** 取得隱私權政策／帳號刪除說明頁連結（原生 App 開啟公開網站，網頁版走相對路徑） */
export function getLegalPageUrl(page: 'privacy' | 'delete-account'): string {
  const filename = page === 'privacy' ? 'privacy.html' : 'delete-account.html';
  return isNativeApp() ? `${PUBLIC_APP_BASE_URL}${filename}` : `./${filename}`;
}

/**
 * 透過 Capacitor 原生 Google Credential Manager 登入，回傳 Firebase JS SDK 可用的 AuthCredential。
 * 搭配 capacitor.config.ts 的 `skipNativeAuth: true`，讓整個 App 的 Auth / Firestore / RTDB 統一走 JS SDK。
 */
export async function nativeSignInWithGoogle(): Promise<AuthCredential> {
  const result = await FirebaseAuthentication.signInWithGoogle();
  const idToken = result.credential?.idToken;
  const accessToken = result.credential?.accessToken;
  if (!idToken && !accessToken) {
    throw new Error('原生 Google 登入未回傳有效憑證（請確認 Firebase Android App 與 SHA-1 已設定完成）。');
  }
  return GoogleAuthProvider.credential(idToken ?? null, accessToken ?? null);
}

/** 原生層登出，清除裝置上的 Google 帳戶快取 */
export async function nativeSignOut(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await FirebaseAuthentication.signOut();
  } catch {
    // 忽略未登入原生層時的登出例外
  }
}

/** 依深／亮色主題同步 Android / iOS 狀態列外觀 */
export async function syncNativeStatusBar(theme: 'dark' | 'light'): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light
    });
    if (getNativePlatform() === 'android') {
      await StatusBar.setBackgroundColor({
        color: theme === 'dark' ? '#0b0e14' : '#f4f6fb'
      });
    }
  } catch {
    // 忽略不支援狀態列設定的裝置環境
  }
}

export type NativeHapticKind = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

/** 原生觸覺震動回饋（僅於 Capacitor 原生環境呼叫，不拋出錯誤） */
export function triggerNativeHaptic(kind: NativeHapticKind): boolean {
  if (!isNativeApp()) return false;
  try {
    if (kind === 'success') {
      void Haptics.notification({ type: NotificationType.Success });
    } else if (kind === 'warning') {
      void Haptics.notification({ type: NotificationType.Warning });
    } else if (kind === 'error') {
      void Haptics.notification({ type: NotificationType.Error });
    } else if (kind === 'heavy') {
      void Haptics.impact({ style: ImpactStyle.Heavy });
    } else if (kind === 'medium') {
      void Haptics.impact({ style: ImpactStyle.Medium });
    } else {
      void Haptics.impact({ style: ImpactStyle.Light });
    }
    return true;
  } catch {
    return false;
  }
}
