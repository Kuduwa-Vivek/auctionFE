const KEY = 'selectedAuctionId';

export function selectedAuctionId() {
  return sessionStorage.getItem(KEY);
}

export function selectAuction(id) {
  if (id) {
    sessionStorage.setItem(KEY, String(id));
  }
}
