export default function CameraView({ videoRef, canvasRef, mirrored = true }) {
  return (
    <div className="relative w-full aspect-[4/3] bg-zinc-900 rounded-2xl overflow-hidden">
      <video
        ref={videoRef}
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover ${mirrored ? "scale-x-[-1]" : ""}`}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full object-cover ${mirrored ? "scale-x-[-1]" : ""}`}
      />
    </div>
  );
}
