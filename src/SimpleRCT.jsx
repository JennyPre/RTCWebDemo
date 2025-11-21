import React, { useRef, useState, useEffect } from 'react';
import { Video, Users } from 'lucide-react';
import io from 'socket.io-client';
import styles from './VideoPlayer.module.css';

export default function WebRTCWithServer() {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const socketRef = useRef(null);
  const peerConnectionRef = useRef(null);

  const [localStream, setLocalStream] = useState(null);
  const [roomId, setRoomId] = useState('');
  const [currentRoom, setCurrentRoom] = useState('');
  const [remotePeerId, setRemotePeerId] = useState(null);
  const [serverConnected, setServerConnected] = useState(false);

  useEffect(() => {
    console.log('connecting to server');
    socketRef.current = io('http://localhost:3001');

    // Socket event handlers to log and manage connection state
    socketRef.current.on('connect', () => {
      console.log('connected to server');
      setServerConnected(true);
    });
    socketRef.current.on('disconnect', () => {
      console.log('disconnected from server');
      setServerConnected(false);
    });

    // when another user joins the room
    socketRef.current.on('user-joined', async (userId) => {
      console.log('user joined room:', userId);
      setRemotePeerId(userId);

      // store in peer connection ref
      if (peerConnectionRef.current?.remotePeerRef) {
        peerConnectionRef.current.remotePeerRef.current = userId;
      }

      // create and send offer
      if (peerConnectionRef.current) {
        const offer = await peerConnectionRef.current.createOffer();
        await peerConnectionRef.current.setLocalDescription(offer);

        console.log('sending offer to:', userId);
        socketRef.current.emit('offer', {offer: offer,target: userId});
      }
    });

    // when receiving an offer
    socketRef.current.on('offer', async (data) => {
      console.log('received offer from:', data.sender);
      setRemotePeerId(data.sender);

      // store in peer connection ref
      if (peerConnectionRef.current?.remotePeerRef) {
        peerConnectionRef.current.remotePeerRef.current = data.sender;
      }

      // wait for offer and set it to remote description
      await peerConnectionRef.current.setRemoteDescription(data.offer);
      
      // create and send answer
      const answer = await peerConnectionRef.current.createAnswer();
      await peerConnectionRef.current.setLocalDescription(answer);

      // send answer back
      console.log('sending answer to:', data.sender);
      socketRef.current.emit('answer', {answer: answer,target: data.sender
      });
    });

    // when receiving an answer it is set to remote description
    socketRef.current.on('answer', async (data) => {
      console.log('received answer from:', data.sender);
      await peerConnectionRef.current.setRemoteDescription(data.answer);
    });

    // when receiving ICE candidates
    socketRef.current.on('ice-candidate', async (data) => {
      console.log('received ICE candidate');
      try {
        await peerConnectionRef.current.addIceCandidate(data.candidate);
      } catch (err) {
        console.error('Error adding ICE candidate:', err);
      }
    });

    return () => {socketRef.current?.disconnect();};
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      // show local video element
      localVideoRef.current.srcObject = stream;
      setLocalStream(stream);

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      // add tracks
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // handle remote tracks
      // received stream is assigned to the remote video ref
      // and play is forced after a short delay
      pc.ontrack = (event) => {
        console.log('remote track received:', event.streams[0]);
        console.log('track kind:', event.track.kind);
        console.log('track enabled:', event.track.enabled);
        console.log('stream active:', event.streams[0].active);
        console.log('stream tracks:', event.streams[0].getTracks().length);

        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
          console.log('set remote video srcObject was set');

          // force play after a short delay, some browsers need this
          setTimeout(() => {
            remoteVideoRef.current.play()
              .then(() => console.log('remote video playing'))
              .catch(e => console.log('play error:', e));
          }, 100);
        }
      };

      // log connection state changes
      pc.onconnectionstatechange = () => {
        console.log('connection state:', pc.connectionState);
      };

      pc.oniceconnectionstatechange = () => {
        console.log('ice connection state:', pc.iceConnectionState);
      };

      // handle ICE candidates - store remotePeerId in ref
      const remotePeerRef = { current: null };
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          // get the current remote peer from state or ref
          const targetPeer = remotePeerRef.current || remotePeerId;
          if (targetPeer) {
            console.log('sending ICE candidate to:', targetPeer);
            socketRef.current.emit('ice-candidate', {
              target: targetPeer,
              candidate: event.candidate
            });
          }
        }
      };

      // Store ref for ICE candidate handler
      pc.remotePeerRef = remotePeerRef;

      peerConnectionRef.current = pc;
      console.log('camera started and peer connection created');

    } catch (err) {
      alert('camera error: ' + err.message);
    }
  };

  const joinRoom = () => {
    if (!roomId.trim()) {
      alert('enter a room ID');
      return;
    }
    if (!localStream) {
      alert('start camera first');
      return;
    }

    console.log('joining room:', roomId);
    socketRef.current.emit('join-room', roomId);
    setCurrentRoom(roomId);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #1a1a2e, #684700)',
      padding: '2rem',
      color: 'white'
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        <h1 style={{marginBottom: '1rem', fontSize: '2rem'}}>WebRTC with Signaling Server</h1>

        <div style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '1rem',
          borderRadius: '0.5rem',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <strong>Server:</strong> {serverConnected ? 'connected' : 'disconnected'}
            {currentRoom && <span style={{marginLeft: '2rem'}}><strong>Room:</strong> {currentRoom}</span>}
            {remotePeerId && <span style={{marginLeft: '2rem'}}><strong>Peer:</strong> {remotePeerId.substring(0,8)}...</span>}
          </div>
        </div>


        <div className={styles.videoGrid}>

          {/* Local Video */}
            <div className={styles.videoBox}>
              <video
                ref={localVideoRef}
                className={styles.video}
                autoPlay
                muted
                playsInline
              />
              <div className={styles.videoLabel}>Local Video</div>
            </div>

            {/* Remote Video */}
              <div className={styles.videoBox}>
                <video
                  ref={remoteVideoRef}
                  className={styles.video}
                  autoPlay
                  playsInline
                />
                <div className={styles.videoLabel}>Remote Video</div>
              </div>

        </div>

        <div className={styles.controlPanel}>

           {/* button to start the camera */}
            <button onClick={startCamera} className={styles.primaryButton}>
                <Video size={20}/>Start Camera</button>

        </div>


        {/* Controls */}
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '2rem',
          borderRadius: '0.5rem'
        }}>


          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            gap: '1rem'
          }}>
            <input
              className={styles.formStyle}
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Enter room ID (e.g., test123)"
              disabled={!!currentRoom}

            />

            <button
              className={styles.primaryButton}
              onClick={joinRoom}
              disabled={!localStream || !!currentRoom}>
              <Users size={20} />{currentRoom ? 'In Room' : 'Join Room'}</button>

        {/* TODO: implement this button */}
            <button
              className={styles.primaryButton}
              onClick={joinRoom}>
            <Video size={20}/>TODO implemnt color change</button>

          </div>
        </div>

        {/* Instructions */}
        <div className= {styles.contextArea}>
          <h2 style={{marginBottom: '1rem'}}>How To</h2>
          <ol style={{lineHeight: '1.8'}}>
            <li><strong>Start server:</strong> cd server && npm start (port 3001)</li>
            <li><strong>both tabs:</strong>"Start Camera"</li>
            <li><strong>both tabs:</strong> Enter same room ID (e.g. "123")</li>
            <li><strong>both tabs:</strong> "Join Room"</li>
            <li>video will connect automatically via server</li>
          </ol>
        </div>
      </div>
    </div>
  );
}