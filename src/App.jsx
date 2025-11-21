import React, { useState } from 'react';
import { Video, Camera, Users } from 'lucide-react';
import styles from './VideoPlayer.module.css';

import VideoPlayerMode from './VideoPlayerMode';
import SimpleWebRTC from './SimpleRCT';

export default function App() {
  const [mode, setMode] = useState('player'); // 'player', 'webcam', or 'webrtc'

  return (
    <div className={styles.container}>
      {/* Card that contains both menu and content */}
      <div className={styles.appCard}>
        {/* Tab Menu */}
        <div className={styles.tabMenu}>
          <button
            className={`${styles.tab} ${mode === 'player' ? styles.tabActive : ''}`}
            onClick={() => setMode('player')}
          >
            <Video size={20} />
            <span>Video Player</span>
          </button>
          

          <button
            className={`${styles.tab} ${mode === 'simple_webrtc' ? styles.tabActive : ''}`}
            onClick={() => setMode('simple_webrtc')}
          >
            <Users size={20} />
            <span>Simple WebRTC Chat</span>
          </button>
        </div>

        {/* Content Area - Shows different modes */}
        <div className={styles.contentArea}>
          {mode === 'player' && <VideoPlayerMode />}
          {mode === 'simple_webrtc' && <SimpleWebRTC/>}
        </div>
      </div>
    </div>
  );
}