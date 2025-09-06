// index.js
import { getAuctionPage, getAllAuction } from "./fetch";
import { getAllProfits, getPetLists } from "./petObject";

(async () => {
  await getAllAuction();
   console.log('profits: ', getAllProfits(getPetLists()));
})()