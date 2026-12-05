export function mediaUrl(hash) {
  const raw = new URLSearchParams(hash.replace(/^#/, "")).get("u");
  if (!raw) throw new Error("لینک ویدئو موجود نیست. دوباره از برنامه وارد شو.");
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("لینک پخش معتبر نیست.");
  return url.href;
}

export function vlcLinks(url, userAgent) {
  const android = /Android/i.test(userAgent);
  const ios = /iPhone|iPad|iPod/i.test(userAgent);
  const store = android ? "https://play.google.com/store/apps/details?id=org.videolan.vlc"
    : ios ? "https://apps.apple.com/app/vlc-media-player/id650377962" : "https://www.videolan.org/vlc/";
  const media = new URL(url);
  const path = (media.host + media.pathname + media.search).replace(/;/g, "%3B");
  const open = android
    ? `intent://${path}#Intent;scheme=https;action=android.intent.action.VIEW;package=org.videolan.vlc;type=video/*;S.browser_fallback_url=${encodeURIComponent(store)};end`
    : ios ? `vlc-x-callback://x-callback-url/stream?url=${encodeURIComponent(url)}` : null;
  const automaticOpen = android ? open.replace(/;S\.browser_fallback_url=[^;]*/, "") : open;
  return { open, automaticOpen, store, official: android ? "https://www.videolan.org/vlc/download-android.html" : "https://www.videolan.org/vlc/" };
}

if (typeof document !== "undefined") {
  const status = document.getElementById("status");
  const play = document.getElementById("play");
  const copy = document.getElementById("copy");
  try {
    const url = mediaUrl(location.hash);
    const links = vlcLinks(url, navigator.userAgent);
    document.getElementById("store").href = links.store;
    document.getElementById("official").href = links.official;
    const open = (automatic = false) => {
      if (links.open) {
        status.textContent = "در حال درخواست بازشدن VLC… اگر باز نشد، دکمهٔ پخش را بزن یا VLC را نصب کن.";
        location.href = automatic ? links.automaticOpen : links.open;
      } else {
        status.textContent = "در VLC بخش Media → Open Network Stream را باز کن و لینک کپی‌شده را وارد کن.";
      }
    };
    play.disabled = !links.open;
    copy.disabled = false;
    play.onclick = () => open();
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = "لینک کپی شد. آن را در VLC باز کن.";
      } catch {
        status.textContent = "کپی خودکار ممکن نشد.";
      }
    };
    open(true);
  } catch (error) {
    status.textContent = error.message || "لینک معتبر نیست.";
  }
}
