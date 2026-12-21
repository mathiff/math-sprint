import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.mathiff.mathsprint',
  appName: '數練速練',
  webDir: 'dist',
  server: {
    // 使用 https scheme，確保 Web Crypto / Firebase / 剪貼簿等安全上下文 API 正常運作
    androidScheme: 'https',
    hostname: 'mathsprint.app'
  },
  android: {
    backgroundColor: '#0b0e14',
    allowMixedContent: false
  },
  plugins: {
    FirebaseAuthentication: {
      // 保留 Firebase JS SDK 管理 Auth / Firestore / RTDB，僅於原生層取得 Google 憑證
      skipNativeAuth: true,
      providers: ['google.com']
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#0b0e14'
    }
  }
};

export default config;
