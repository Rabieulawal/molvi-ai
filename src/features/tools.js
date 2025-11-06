/**
 * tools.js
 * Contains logic for the Islamic tools like Zakat Calculator and Halal Checker.
 */
import * as utils from '../utils.js';
import { halalDb } from '../config/constants.js';

/**
 * Calculates Zakat based on user input.
 */
export function calculateZakat() {
    const goldPrice = parseFloat(utils.$('#goldPrice').value) || 0;
    const goldGrams = parseFloat(utils.$('#goldGrams').value) || 0;
    const silverPrice = parseFloat(utils.$('#silverPrice').value) || 0;
    const silverGrams = parseFloat(utils.$('#silverGrams').value) || 0;
    const cash = parseFloat(utils.$('#cash').value) || 0;
    const inventory = parseFloat(utils.$('#inventory').value) || 0;
    const debts = parseFloat(utils.$('#debts').value) || 0;
    const nisabBasis = utils.$('#nisabBasis').value;

    const nisabGold = goldPrice * 85;
    const nisabSilver = silverPrice * 595;
    const nisab = nisabBasis === 'gold' ? nisabGold : nisabSilver;

    const totalAssets = (goldGrams * goldPrice) + (silverGrams * silverPrice) + cash + inventory;
    const zakatableAmount = totalAssets - debts;

    let result = '';
    if (zakatableAmount >= nisab) {
        const zakatDue = zakatableAmount * 0.025;
        result = `Nisab (${nisabBasis}): ${nisab.toFixed(2)}\nZakatable Assets: ${zakatableAmount.toFixed(2)}\nZakat Due: ${zakatDue.toFixed(2)}`;
    } else {
        result = `Nisab (${nisabBasis}): ${nisab.toFixed(2)}\nYour assets (${zakatableAmount.toFixed(2)}) are below the Nisab threshold. No Zakat is due.`;
    }
    utils.$('#zakatOut').textContent = result;
}

/**
 * Checks a list of ingredients against a database of Haram/Mushbooh items.
 */
export function checkHalal() {
    const ingredients = utils.$('#ingInput').value.toLowerCase().split(/[,.\n]/).map(i => i.trim()).filter(Boolean);
    const outputEl = utils.$('#halalOut');
    
    if (ingredients.length === 0) {
        outputEl.textContent = 'Please enter some ingredients to check.';
        return;
    }

    let results = {
        haram: [],
        mushbooh: [],
        halal: []
    };

    ingredients.forEach(ing => {
        if (halalDb.haram.some(h => ing.includes(h))) {
            results.haram.push(ing);
        } else if (halalDb.mushbooh.some(m => ing.includes(m))) {
            results.mushbooh.push(ing);
        } else {
            results.halal.push(ing);
        }
    });

    let output = '';
    if (results.haram.length > 0) {
        output += `🔴 HARAM FOUND:\n- ${results.haram.join('\n- ')}\n\n`;
    }
    if (results.mushbooh.length > 0) {
        output += `🟡 DOUBTFUL (Mushbooh):\n- ${results.mushbooh.join('\n- ')}\n\n`;
    }
    if (results.haram.length === 0 && results.mushbooh.length === 0) {
        output += '✅ All ingredients appear to be Halal based on the provided list.\n\n';
    } else if (results.halal.length > 0) {
         output += `✅ Halal Ingredients:\n- ${results.halal.join('\n- ')}\n\n`;
    }

    output += "Disclaimer: This is a basic check and not a substitute for official certification. Always verify with the product manufacturer.";
    outputEl.textContent = output;
}
