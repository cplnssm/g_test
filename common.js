/* common.js */

// ==========================================
// 1. Cloudflare Web Analytics 自動読み込み
// ==========================================
(function() {
    const CF_TOKEN = 'a2d1d1fedb444d269106c064b1cccc3a';
    if (!CF_TOKEN) return;

    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    document.body.appendChild(script);
})();

// ==========================================
// 2. 共通ユーティリティ関数
// ==========================================

/**
 * 現在日時を yyyymmddhh24miss または yyyymmdd_hh24miss 形式で取得
 * @param {boolean} withUnderscore 日付と時刻の間に「_」を入れる場合は true
 */
function getFormattedTimestamp(withUnderscore = false) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mi = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const sep = withUnderscore ? '_' : '';
    return `${yyyy}${mm}${dd}${sep}${hh}${mi}${ss}`;
}

/**
 * Blobデータをファイルとしてブラウザにダウンロードさせる共通処理
 */
function triggerDownload(blob, fileName) {
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
}

/**
 * 「TOPに戻る」ボタンをまとめて有効化（btn_top / btn_top2 対応）
 */
function bindTopButtons() {
    ['btn_top', 'btn_top2'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn && !btn.dataset.boundTop) {
            btn.dataset.boundTop = 'true';
            btn.addEventListener('click', function() {
                window.location.href = 'index.html';
            });
        }
    });
}

/**
 * X（旧Twitter）のハッシュタグリンクを設定する共通処理
 * @param {string} elementId 対象の<a>タグのID
 * @param {'search'|'tweet'} mode 'search'=検索画面を開く / 'tweet'=投稿画面を開く
 */
function setupXHashtagLink(elementId, mode = 'search') {
    const el = document.getElementById(elementId);
    if (!el || el.dataset.boundX) return;

    const hashtagName = 'カプラノススメ';
    el.dataset.boundX = 'true';
    el.textContent = `#${hashtagName}`;

    el.addEventListener('click', function(e) {
        e.preventDefault();
        const encodedTag = encodeURIComponent(hashtagName);
        const baseUrl = 'https://x.com';

        let shareUrl = '';
        if (mode === 'tweet') {
            // sessionStorageからサムネイルURLを取得
            const thumbUrl = sessionStorage.getItem('p_thumb_url') || '';
            let videoUrl = '';

            if (thumbUrl) {
                // サムネイルURL（/vi/動画ID/ または /vi_webp/動画ID/）から11桁の動画IDを抽出
                const match = thumbUrl.match(/\/vi(?:_webp)?\/([a-zA-Z0-9_-]{11})\//);
                if (match && match[1]) {
                    // PC・スマホ共通で最短の公式短縮URLに変換
                    videoUrl = 'https://youtu.be' + '/' + match[1];
                } else {
                    // パターンに一致しない場合はURLを追記しない
                    videoUrl = '';
                }
            }
            
            // ハッシュタグを先頭にし、動画URLがある場合は改行を3つ(\n\n\n)挟んで追記
            const tweetText = videoUrl 
                ? `#${hashtagName}\n\n\n${videoUrl}` 
                : `#${hashtagName}`;

            const params = new URLSearchParams();
            params.set('text', tweetText);

            shareUrl = `${baseUrl}/intent/tweet?${params.toString()}`;
        } else {
            shareUrl = `${baseUrl}/search?q=${encodedTag}`;
        }

        window.open(shareUrl, '_blank', 'noopener,noreferrer');
    });
}


/**
 * アプリ内ブラウザの警告表示
 */
// 
function showInAppBrowserWarning() {
    const ua = navigator.userAgent.toLowerCase();

    // 判定したいアプリ内ブラウザのキーワード
    const inAppKeywords = ['line', 'twitter', 'instagram', 'fbav', 'fban', 'tiktok', 'yjapp'];
    const isInAppBrowser = inAppKeywords.some(keyword => ua.includes(keyword));
    const pOpenMobile = document.getElementById('warning_open_mobile');

    if (isInAppBrowser) {
        const warningBanner = document.createElement('div');
        warningBanner.id = 'inapp-warning';
        warningBanner.style.cssText = `
            background: #fff3cd;
            color: #856404;
            padding: 12px 16px;
            text-align: center;
            font-size: 14px;
            line-height: 1.5;
            border-bottom: 1px solid #ffeeba;
            position: relative;
            z-index: 9999;
        `;
        warningBanner.innerHTML = '現在アプリ内ブラウザで表示しています。一部機能が正しく動作しないため、メニューから<strong>「Safari / Chrome（外部ブラウザ）で開く」</strong>を選択してください。';

        // bodyの一番上に挿入
        document.body.insertBefore(warningBanner, document.body.firstChild);

        if (pOpenMobile){
            pOpenMobile.style.display = 'block';
        }
    }
}

// ページ読み込み時に自動設定
document.addEventListener('DOMContentLoaded', function() {
    bindTopButtons();
    setupXHashtagLink('show_x_btn', 'search');
    setupXHashtagLink('show_x_btn2', 'search');
    setupXHashtagLink('share_x_btn', 'tweet');
    showInAppBrowserWarning();
});

