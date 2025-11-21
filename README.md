# WebRTC Video Chat

There is a video player and a video stream demo written with REACT.

## Setup

the project uses a docker container, make sure docker and docker-compose are installed, the you can simply do docker-compose up

when encountering permission errors with docker try: 
- DOCKER GROUP: sudo usermod -aG docker $USER

### Start signaling server

```
cd server
npm install
npm start
```

will run on `http://localhost:3001`

### Run app

might need sudo to run

```
npm install
sudo docker-compose up
```

### WebRTC Connection 

Web Real Time Communication is established and run after the following scheme: 

1. Signaling Phase: peers exchange information via socket.io server
2. ice process: STUN server finds network paths and public IPs 
3. connection: direct media stream can flow afterwards over the peers

