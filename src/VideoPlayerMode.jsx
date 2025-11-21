import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, SkipBack, SkipForward} from 'lucide-react';
import styles from './VideoPlayer.module.css';

export default function VideoPlayerMode() {
  // to require DOM access
  const videoRef = useRef(null);
  // state hooks to manage video player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Update current time as video plays
  useEffect(() => {

    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressChange = (e) => {
    const video = videoRef.current;
    const newTime = parseFloat(e.target.value);
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const video = videoRef.current;
    const newVolume = parseFloat(e.target.value);
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (isMuted) {
      video.volume = volume || 0.5;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const skip = (seconds) => {
    const video = videoRef.current;
    video.currentTime += seconds;
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };



  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div 
          className={styles.videoContainer}
          onMouseEnter={() => setShowControls(true)}
          onMouseLeave={() => setShowControls(isPlaying ? false : true)}
        >
          {/* Video Element: loads sample video from googleapis */}
          <video
            ref={videoRef}
            className="styles.video"
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            onClick={togglePlay}
          >
            Your browser does not support the video tag.
          </video>

          {/* Controls Overlay:  */}
          <div
            className={`${styles.controlsOverlay} ${
              showControls ? styles.controlsVisible : styles.controlsHidden
            }`}
          >
            {/* Progress Bar */}
            <div className={styles.progressContainer}>
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleProgressChange}
                className={styles.progressBar}/>
              <div className={styles.timeDisplay}>
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Control Buttons */}
            <div className={styles.controlsContainer}>
              <div className={styles.leftControls}>

                {/* Play/Pause */}
                <button
                  onClick={togglePlay}
                  className={styles.controlButton}
                >
                  {isPlaying ? <Pause size={28} /> : <Play size={28} />}
                </button>


                {/* Skip Controls */}
                <button
                  onClick={() => skip(-10)}
                  className={styles.controlButton}
                >
                  <SkipBack size={24} />
                </button>
                <button
                  onClick={() => skip(10)}
                  className={styles.controlButton}>
                  <SkipForward size={24} />
                </button>

                {/* Volume */}
                <div className={styles.volumeContainer}>
                  <button
                    onClick={toggleMute}
                    className={styles.controlButton}>
                    {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className={styles.volumeSlider}
                  />
                </div>
              </div>

              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className={styles.controlButton}>
                <Maximize size={24} />
              </button>
            </div>
          </div>

          {/* Center Play Button (when paused) */}
          {!isPlaying && (
            <button
              onClick={togglePlay}
              className={styles.playButton}>
              <Play size={48} />
            </button>
          )}
        </div>

        {/* Info Panel  TODO: add to CSS file as well*/}
        <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
          <h2 className="text-2xl font-bold mb-2">React Video Player Demo</h2>
          <p className="text-gray-300 mb-4">
            This is just a simple demo of a video player with some control elements such as play/pause, progress bar, volume control, and fullscreen toggle.
          </p>
        </div>


      </div>
    </div>
  );
}