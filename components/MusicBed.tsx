"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A real room behind the app.
 *
 * The bed is a licensed dark-ambient piece streamed from YouTube — nothing is
 * baked into the bundle, nothing is pirated, and the vibe is whatever the
 * house is playing tonight. It is muted until the guest asks for it, and it
 * fades down under the rituals so the rite is never fighting the music.
 *
 * Swap MUSIC.id to change the night's bed.
 */

export const MUSIC = {
  id: "ACOi5k055b8",
  title: "Ritual dark ambient",
  credit: "via YouTube",
};

/** Loads the IFrame API once and hands back the player. */
function useYouTube(onReady: (player: YTPlayer) => void) {
  const playerRef = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as unknown as {
      YT?: YTNamespace;
      onYouTubeIframeAPIReady?: () => void;
    };

    const mount = () => {
      if (!w.YT || playerRef.current) return;
      playerRef.current = new w.YT.Player("yt-bed", {
        videoId: MUSIC.id,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          loop: 1,
          playlist: MUSIC.id,
          rel: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(0);
            setReady(true);
            onReady(e.target);
          },
        },
      });
    };

    if (w.YT) {
      mount();
      return;
    }
    w.onYouTubeIframeAPIReady = mount;
    if (!document.getElementById("yt-api")) {
      const tag = document.createElement("script");
      tag.id = "yt-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  }, [onReady]);

  return { ready, player: playerRef };
}

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (v: number) => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (s: number, allow: boolean) => void;
  getPlayerState: () => number;
};

type YTNamespace = {
  Player: new (
    el: string | HTMLElement,
    opts: {
      videoId: string;
      playerVars: Record<string, number | string>;
      events: { onReady: (e: { target: YTPlayer }) => void };
    },
  ) => YTPlayer;
};

export function MusicBed({ on, duck }: { on: boolean; duck: boolean }) {
  const player = useRef<YTPlayer | null>(null);

  const handleReady = (p: YTPlayer) => {
    player.current = p;
    p.setVolume(0);
  };

  useYouTube(handleReady);

  /* volume follows state: off = silent, on = 34, ritual = 12 */
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const target = !on ? 0 : duck ? 12 : 34;

    if (!on) {
      p.setVolume(0);
      const t = setTimeout(() => {
        try {
          p.pauseVideo();
        } catch {
          /* not ready */
        }
      }, 400);
      return () => clearTimeout(t);
    }

    try {
      p.unMute();
      p.playVideo();
    } catch {
      /* autoplay blocked until a tap, which the opening always provides */
    }

    let v = 0;
    const step = setInterval(() => {
      v += Math.max(1, Math.ceil((target - v) / 6));
      if (v >= target) {
        v = target;
        clearInterval(step);
      }
      try {
        p.setVolume(v);
      } catch {
        clearInterval(step);
      }
    }, 220);
    return () => clearInterval(step);
  }, [on, duck]);

  return (
    <div className="yt-bed-wrap" aria-hidden>
      <div id="yt-bed" />
    </div>
  );
}
