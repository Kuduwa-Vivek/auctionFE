import { createContext, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { createAuctionClient } from '../services/websocket';

const AuctionContext = createContext(null);

export function AuctionProvider({ auctionId, children }) {
  const [snapshot, setSnapshot] = useState(null);
  const [connection, setConnection] = useState('connecting');
  const [lastEvent, setLastEvent] = useState(null);
  const [bidResult, setBidResult] = useState(null);
  const [loadError, setLoadError] = useState('');
  const clientRef = useRef(null);

  function applySnapshot(data) {
    setSnapshot({ ...data, receivedAt: Date.now() });
    setLoadError('');
  }

  useEffect(() => {
    if (!auctionId) {
      return undefined;
    }
    let active = true;
    setConnection('connecting');
    api.get(`/public/auctions/${auctionId}/state`)
      .then((response) => {
        if (active) {
          applySnapshot(response.data.data);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError('The auction state could not be loaded.');
        }
      });
    const client = createAuctionClient({
      auctionId,
      token: sessionStorage.getItem('accessToken'),
      onSnapshot: (data) => active && applySnapshot(data),
      onEvent: (event) => active && setLastEvent(event),
      onBidResult: (event) => active && setBidResult(event),
      onStatus: (status) => active && setConnection(status)
    });
    clientRef.current = client;
    return () => {
      active = false;
      client.deactivate();
      clientRef.current = null;
    };
  }, [auctionId]);

  async function placeBid(auctionPlayerId, bidAmount) {
    const requestId = crypto.randomUUID();
    const payload = { auctionPlayerId, bidAmount, requestId };
    if (clientRef.current?.connected) {
      clientRef.current.publish({ destination: `/app/auction/${auctionId}/bid`, body: JSON.stringify(payload) });
      return;
    }
    const response = await api.post('/captain/bids', payload, { params: { auctionId } });
    setBidResult(response.data.data);
    const refreshed = await api.get(`/public/auctions/${auctionId}/state`);
    applySnapshot(refreshed.data.data);
  }

  return (
    <AuctionContext.Provider value={{ auctionId, snapshot, connection, lastEvent, bidResult, loadError, placeBid, setBidResult }}>
      {children}
    </AuctionContext.Provider>
  );
}

export function useAuction() {
  return useContext(AuctionContext);
}
