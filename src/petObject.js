// petObject.js

const XP_TO_MAX_EPIC = 18608500;
const XP_TO_MAX_LEGEN = 25353230;
const XP_TO_MAX_MYTHIC = 25353230;


class Pet {
    constructor(name, rarity, priceMinLvl, priceMaxLvl) {
        this.name = name;
        this.rarity = rarity;
        this.priceMinLvl = priceMinLvl;
        this.priceMaxLvl = priceMaxLvl;
        this.coinPerXp = calcCoinPerXp(priceMinLvl, priceMaxLvl, this.rarity);
    }
}


class PetList {
    constructor(name, rarity) {
        this.name = name;
        this.rarity = rarity;
        this.matchingPets = [];
    }

    tryAddPet(item) {
    const match = (item.item_name).match(/\[Lvl (\d+)\]\s+(.+)/);
    const petName = match[2];
        if (petName === this.name && item.tier === this.rarity) {
            this.matchingPets.push(item);
        }
    }
}


let petLists = {};

function addPet(item) {
    const match = (item.item_name).match(/\[Lvl (\d+)\]\s+(.+)/);
    const petName = match[2];
    const key = `${item.tier} ${petName}`;
    if (!petLists[key]) {
        petLists[key] = new PetList(petName, item.tier);
    }
    petLists[key].tryAddPet(item);
}


function setPetLists(list){
    petLists = list;
}


function getPetLists() {
    return petLists;
}


function queryPetList(rarity, name, level){
    const formatedRarity = rarity.toUpperCase();
    const formatedName = capitalizeWords(name)
    const key = `${formatedRarity} ${formatedName}`;
    if(level === undefined || (level != 100 && level != 1)) {
        if(petLists[key] === undefined){
            console.warn('No pet found with matching criteria')
            return false;
        }else {
            return petLists[key];
        }
    }else{
        const result = structuredClone(petLists[key]);
        if(level === 1){
            result.matchingPets = result.matchingPets.filter((word) => word.item_name.startsWith(`[Lvl 1]`));
        }else {
            result.matchingPets = result.matchingPets.filter((word) => word.item_name.startsWith(`[Lvl 100]`));
        }
        return result;
    }
}


function queryPetProfit(rarity, name){
    const formatedRarity = rarity.toUpperCase();
    const formatedName = capitalizeWords(name);
    const key = `${formatedRarity} ${formatedName}`;

    if(queryPetList(rarity, name) !== false){
        const matchingLvlOne = queryPetList(rarity, name, 1).matchingPets;
        const matchingLvlMax = queryPetList(rarity, name, 100).matchingPets;
        
        const minPriceOne = matchingLvlOne.length > 0 
            ? Math.min(...matchingLvlOne.map(v => v.starting_bid)) 
            : Infinity;

        const minPriceMax = matchingLvlMax.length > 0 
            ? Math.min(...matchingLvlMax.map(v => v.starting_bid)) 
            : Infinity;

        const pet = new Pet(formatedName, formatedRarity, minPriceOne, minPriceMax);

        return pet;
    }else {
        return Infinity;
    }
}


function getAllProfits(petList){
    let calculatedProfits = [];

    for(const key in petList){
        const petGroup = petList[key];
        const petProfit = queryPetProfit(petGroup.rarity, petGroup.name);
        const pet = `${petGroup.rarity} ${petGroup.name}`
        if(petProfit.coinPerXp !== -Infinity){
            calculatedProfits.push(petProfit);
        }
    }

    calculatedProfits.sort((a, b) => b.coinPerXp - a.coinPerXp);

    return calculatedProfits;
}


function calcCoinPerXp(priceMinLvl, priceMaxLvl, rarity){
    let calc = 0;
    if(rarity === 'LEGENDARY'){
        calc = (priceMaxLvl - priceMinLvl) / XP_TO_MAX_LEGEN;
        if(calc === Infinity || calc === -Infinity) {
            return -Infinity;
        }
    }else if(rarity === 'EPIC'){
        calc = (priceMaxLvl - priceMinLvl) / XP_TO_MAX_EPIC;
        if(calc === Infinity || calc === -Infinity) {
            return -Infinity;
        }
    }
    else if(rarity === 'MYTHIC'){
        calc = (priceMaxLvl - priceMinLvl) / XP_TO_MAX_MYTHIC;
        if(calc === Infinity || calc === -Infinity) {
            return -Infinity;
        }
    }
    return calc
}


function slimAuction(auction) {
    return {
        bin: auction.bin,
        item_lore: auction.item_lore,
        item_name: auction.item_name,
        starting_bid: auction.starting_bid,
        tier: auction.tier
    };
}



function capitalizeWords(str) {
    return str
        .split(" ")                
        .map(word => word.charAt(0).toUpperCase() + word.slice(1)) 
        .join(" ");                
}


function parsePetInfo(item){
    const match = (item.item_name).match(/\[Lvl (\d+)\]\s+(.+)/);
    const lvl = match[1];
    const name = match[2];
    const tier = item.tier;

    return [lvl, capitalizeWords(name), tier.toUpperCase()];
}


function setStorageProfit(profits){
    localStorage.setItem('profits', JSON.stringify(profits));
}

function getStorageProfit() {
    let calculatedProfits = JSON.parse(localStorage.getItem('profits'), (key, value) => {
        if (
            value && typeof value === 'object' &&
            'name' in value &&
            'rarity' in value &&
            'priceMinLvl' in value &&
            'priceMaxLvl' in value
        ) {
            const pet = new Pet(value.name, value.rarity, value.priceMinLvl, value.priceMaxLvl);
            return pet;
        }
        return value;
    });
    return calculatedProfits;
}


export { PetList, getPetLists, addPet, getAllProfits, setPetLists, slimAuction, setStorageProfit, getStorageProfit };
