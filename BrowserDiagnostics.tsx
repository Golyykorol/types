import React, { useEffect, useState } from 'react';

export default function BrowserDiagnostics() {
  const [info, setInfo] = useState<any>({});
  
  useEffect(() => {
    const browserInfo = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      screenWidth: screen.width,
      screenHeight: screen.height,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      pixelRatio: window.devicePixelRatio,
      touchSupport: 'ontouchstart' in window,
      maxTouchPoints: navigator.maxTouchPoints,
      isYandex: /YaBrowser/i.test(navigator.userAgent),
      isTelegram: /Telegram/i.test(navigator.userAgent),
      isMobile: /Mobile/i.test(navigator.userAgent),
      protocol: window.location.protocol,
      hostname: window.location.hostname,
      isFrame: window.self !== window.top,
      referrer: document.referrer,
      hasServiceWorker: 'serviceWorker' in navigator,
      permissions: {}
    };
    
    // Проверка разрешений
    if ('permissions' in navigator) {
      Promise.all([
        navigator.permissions.query({ name: 'camera' }).catch(() => null),
        navigator.permissions.query({ name: 'microphone' }).catch(() => null),
        navigator.permissions.query({ name: 'geolocation' }).catch(() => null),
      ]).then(([camera, microphone, geolocation]) => {
        setInfo({
          ...browserInfo,
          permissions: {
            camera: camera?.state,
            microphone: microphone?.state,
            geolocation: geolocation?.state
          }
        });
      });
    } else {
      setInfo(browserInfo);
    }
  }, []);
  
  return (
    <div style={{
      position: 'fixed',
      bottom: 10,
      right: 10,
      background: 'white',
      border: '1px solid #ccc',
      padding: '10px',
      maxWidth: '300px',
      maxHeight: '400px',
      overflow: 'auto',
      fontSize: '12px',
      zIndex: 9999,
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <h4 style={{ margin: '0 0 10px' }}>Browser Diagnostics</h4>
      <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
        {JSON.stringify(info, null, 2)}
      </pre>
      <button 
        onClick={() => navigator.clipboard.writeText(JSON.stringify(info, null, 2))}
        style={{
          marginTop: '10px',
          padding: '5px 10px',
          background: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Copy to Clipboard
      </button>
    </div>
  );
}
