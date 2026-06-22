'use client';

import { useState, useRef } from "react";
import Link from "next/link";

export default function Request() {
  const [e, t] = useState(false); // e: isSubmitting
  const [n, r] = useState(false); // n: isConfirming
  const [l, i] = useState(""); // l: message
  const [o, u] = useState(""); // o: name
  const [s, a] = useState(""); // s: cause

  const h = useRef<HTMLVideoElement>(null); // h: confirmationVideoRef
  const p = useRef<HTMLAudioElement>(null); // p: externalAudioRef

  const m = () => {
    const y = l.trim();
    const S = o.trim();
    const g = s.trim();

    if (y === "" || S === "" || g === "") {
      alert("कृपया सभी फ़ील्ड भरें। / Please fill all fields.");
      return;
    }

    t(true); // set isSubmitting = true (fade out request box)

    setTimeout(() => {
      r(true); // set isConfirming = true (show confirmation box)
      const C = h.current;
      const f = p.current;
      if (C) {
        C.currentTime = 0;
        C.muted = false;
        C.volume = 1;
        C.play().catch((err) => console.log("Video playback failed", err));
      }
      if (f) {
        f.currentTime = 0;
        f.volume = 0.4;
        f.play().catch((err) => console.log("External audio playback blocked", err));
      }
    }, 300);
  };

  return (
    <div className={`request-page ${n ? "is-confirming" : ""}`}>
      <div className={`box request-box ${e ? "is-hidden" : ""}`} id="requestBox">
        <h1>गलती की सजा - मौत!</h1>
        <p className="subtitle">Mistake's punishment is death.</p>
        <p>गरुड़ पुराण के हिसाब से सबको सजा मिलेगी।</p>
        <p className="subtitle">According to Garuda Purana, everyone will be punished.</p>
        <hr />
        <p>अपनी समस्या लिखो। अपरिचित इन्साफ करेगा।</p>
        <p className="subtitle">Write your complaint. Aparichit will deliver justice.</p>

        <div className="field-grid">
          <label className="field">
            <span className="field-label">शिकायतकर्ता का नाम</span>
            <span className="field-sub">Complainant Name</span>
            <input
              type="text"
              placeholder="अपना नाम लिखें..."
              value={o}
              onChange={(y) => u(y.target.value)}
            />
          </label>

          <label className="field">
            <span className="field-label">शिकायत का कारण</span>
            <span className="field-sub">Cause of Complaint</span>
            <input
              type="text"
              placeholder="कारण लिखें..."
              value={s}
              onChange={(y) => a(y.target.value)}
            />
          </label>
        </div>

        <textarea
          id="input"
          placeholder="अपनी समस्या यहाँ लिखें... / Write your complaint here..."
          value={l}
          onChange={(y) => i(y.target.value)}
        />

        <div className="request-actions">
          <Link className="ghost-link" href="/">
            Back
          </Link>
          <button id="submit" type="button" onClick={m}>
            SUBMIT
          </button>
        </div>
      </div>

      <div className={`box confirmation-box ${n ? "is-visible" : ""}`} id="confirmationBox">
        <video
          ref={h}
          id="confirmationVideo"
          src="/Videos/Video 2.mp4"
          playsInline
          loop
        />
        <div id="confirmationContent">
          {n ? `नाम / Name: ${o.trim()} | कारण / Cause: ${s.trim()} | संदेश / Message: ${l.trim()}` : ""}
        </div>
      </div>

      <audio ref={p} id="externalAudio" src="/Audios/Theme Song.mp3" loop />
    </div>
  );
}
