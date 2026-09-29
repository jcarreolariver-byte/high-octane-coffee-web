import ScrollExpandMedia from './ScrollExpandMedia'

export default function Hero() {
  return (
    <div id="top">
      <ScrollExpandMedia
        mediaType="video"
        mediaSrc="/video/facade-h.mp4"
        mediaSrcMobile="/video/facade-v.mp4"
        posterSrc="/video/facade-poster.webp"
        bgImageSrc="/video/facade-poster.webp"
        title="HIGH OCTANE COFFEE"
        titleAccent="& EATERY"
        subtitle={
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.3em] text-white-cool [text-shadow:0_2px_10px_rgba(0,0,0,0.6)]">
            Colombia&nbsp;&nbsp;→&nbsp;&nbsp;Monroe, NC
          </p>
        }
        scrollToExpand="Scroll to fuel up"
      />
    </div>
  )
}
