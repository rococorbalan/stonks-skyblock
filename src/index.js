// index.js
import "./styles.css"
import { getAuctionPage, getAllAuction } from "./fetch";
import { getAllProfits, getPetLists } from "./petObject";

(async () => {
  await getAllAuction();
})()