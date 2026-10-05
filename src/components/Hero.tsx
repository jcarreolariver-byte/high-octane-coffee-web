import ScrollExpandMedia from './ScrollExpandMedia'

export default function Hero() {
  return (
    <div id="top">
      <ScrollExpandMedia
        mediaType="frames"
        framesPath="/img/hero-frames-h"
        framesPathMobile="/img/hero-frames-v"
        framesCount={43}
        framesCountMobile={40}
        posterSrc="/video/facade-poster.webp"
        bgImageSrc="/img/hero-mountains.webp"
        title="HIGH OCTANE COFFEE"
        titleAccent="CREAMERY & EATERY"
        subtitle={
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.3em] text-white-cool [text-shadow:0_2px_10px_rgba(0,0,0,0.6)]">
            Established 2023&nbsp;&nbsp;—&nbsp;&nbsp;Monroe, NC
          </p>
        }
        scrollToExpand="Scroll to fuel up"
      />
    </div>
  )
}
