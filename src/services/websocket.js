import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

function socketUrl(token) {
  const configured = import.meta.env.VITE_WS_URL;
  const origin = configured || window.location.origin;
  const query = token ? `?token=${encodeURIComponent(token)}` : '';
  return `${origin}/ws-auction${query}`;
}

export function createAuctionClient({ auctionId, token, onSnapshot, onEvent, onBidResult, onStatus }) {
  const client = new Client({
    webSocketFactory: () => new SockJS(socketUrl(token)),
    connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    reconnectDelay: 2500,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      onStatus('connected');
      const read = (callback) => (frame) => callback(JSON.parse(frame.body));
      client.subscribe(`/topic/auction/${auctionId}/state`, read(onSnapshot));
      ['bids', 'player', 'timer', 'teams'].forEach((channel) => {
        client.subscribe(`/topic/auction/${auctionId}/${channel}`, read(onEvent));
      });
      client.subscribe('/user/queue/snapshot', read(onSnapshot));
      client.subscribe('/user/queue/bid-result', read(onBidResult));
      client.publish({ destination: `/app/auction/${auctionId}/join`, body: '{}' });
    },
    onDisconnect: () => onStatus('disconnected'),
    onStompError: () => onStatus('disconnected'),
    onWebSocketClose: () => onStatus('disconnected')
  });
  client.activate();
  return client;
}
