import {
  RTCPeerConnection,
  RTCSessionDescription,
  RTCIceCandidate,
  MediaStream,
  RTCIceCandidateType,
} from 'react-native-webrtc'
import { Socket } from 'socket.io-client'

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
  bundlePolicy: 'max-bundle' as RTCBundlePolicy,
  rtcpMuxPolicy: 'require' as RTCRtcpMuxPolicy,
  iceCandidatePoolSize: 10,
}

export class WebRTCStreamer {
  private peers = new Map<string, RTCPeerConnection>()
  private localStream: MediaStream | null = null
  private socket: Socket
  private camId: string

  constructor(socket: Socket, camId: string) {
    this.socket = socket
    this.camId = camId
  }

  setLocalStream(stream: MediaStream): void {
    this.localStream = stream
  }

  private createPeer(viewerSocketId: string): RTCPeerConnection {
    const pc = new RTCPeerConnection(ICE_SERVERS)

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        pc.addTrack(track, this.localStream!)
      })
    }

    pc.onicecandidate = (event: { candidate: RTCIceCandidateType | null }) => {
      if (event.candidate) {
        this.socket.emit('cam-ice', {
          to: viewerSocketId,
          candidate: event.candidate,
        })
      }
    }

    this.peers.set(viewerSocketId, pc)
    return pc
  }

  async handleViewerJoined(viewerSocketId: string): Promise<void> {
    const pc = this.createPeer(viewerSocketId)

    const offer = await pc.createOffer({})
    await pc.setLocalDescription(offer)

    this.socket.emit('cam-offer', {
      to: viewerSocketId,
      offer: pc.localDescription,
    })
  }

  async handleAnswer(from: string, answer: RTCSessionDescriptionInit): Promise<void> {
    const pc = this.peers.get(from)
    if (!pc) return
    await pc.setRemoteDescription(new RTCSessionDescription(answer))
  }

  async handleIceCandidate(from: string, candidate: RTCIceCandidateType): Promise<void> {
    const pc = this.peers.get(from)
    if (!pc) return
    await pc.addIceCandidate(new RTCIceCandidate(candidate))
  }

  handleViewerLeft(viewerSocketId: string): void {
    const pc = this.peers.get(viewerSocketId)
    if (pc) {
      pc.close()
      this.peers.delete(viewerSocketId)
    }
  }

  destroy(): void {
    this.peers.forEach(pc => pc.close())
    this.peers.clear()
    this.localStream = null
  }

  getPeerCount(): number {
    return this.peers.size
  }
}
