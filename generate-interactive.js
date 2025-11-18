// generate-interactive.js

// 1. Impor modul yang diperlukan
import { generateMnemonic, mnemonicToSeedSync } from 'bip39';
import { derivePath } from 'ed25519-hd-key';
import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import * as readline from 'node:readline/promises'; // Impor modul readline untuk input interaktif
import { stdin as input, stdout as output } from 'node:process';

/**
* Fungsi untuk membuat satu set kredensial dompet.
* @returns {object} - Objek yang berisi mnemonic, privateKeyHex, dan address.
*/
function createWallet() {
const mnemonic = generateMnemonic();
const derivationPath = "m/44'/784'/0'/0'/0'";
const seed = mnemonicToSeedSync(mnemonic);
const { key: derivedPrivateKey } = derivePath(derivationPath, seed);
const privateKeyHex = Buffer.from(derivedPrivateKey).toString('hex');
const keypair = Ed25519Keypair.fromSecretKey(derivedPrivateKey);
const address = keypair.getPublicKey().toSuiAddress();

return { mnemonic, privateKeyHex, address };
}

/**
* Fungsi utama untuk menjalankan generator secara interaktif
* dan mencetak output ke console.log.
*/
async function main() {
// 2. Buat antarmuka readline untuk membaca input dari terminal
const rl = readline.createInterface({ input, output });

console.log("=== Generator Kredensial Dompet Sui ===\n");

// 3. Minta pengguna memasukkan jumlah wallet
const numWalletsArg = await rl.question('Masukan jumlah wallet yang ingin dibuat: ');

// 4. Validasi input dari pengguna
const numWallets = parseInt(numWalletsArg, 10);

if (isNaN(numWallets) || numWallets < 1) {
console.error("\n❌ Error: Jumlah wallet harus berupa angka positif.");
rl.close(); // Tutup antarmuka readline
process.exit(1); // Keluar dari skrip dengan kode error
}

// Siapkan konten yang akan dicetak ke output standar (console.log)
let outputContent = `# --- SUI WALLET CREDENTIALS ---\n`;
outputContent += `# Generated on: ${new Date().toLocaleString()}\n`;
outputContent += `# ⚠️ KEEP THIS FILE SECRET. DO NOT SHARE. ⚠️\n\n`;

// Loop untuk membuat wallet dan menambahkan konten
for (let i = 1; i <= numWallets; i++) {
const wallet = createWallet();
outputContent += `# --- WALLET ${i} ---\n`;
outputContent += `# Address: ${wallet.address}\n`;
outputContent += `WALLET_${i}_MNEMONIC="${wallet.mnemonic}"\n`;
outputContent += `WALLET_${i}_PRIVATE_KEY="${wallet.privateKeyHex}"\n`;
outputContent += `WALLET_${i}_ADDRESS="${wallet.address}"\n`;

if (i < numWallets) {
outputContent += "\n";
}
}

// Tutup antarmuka readline SEBELUM mencetak output akhir
// Ini mencegah prompt readline ikut tertangkap oleh redirect `>`
rl.close();

// Cetak seluruh konten ke terminal. Output inilah yang akan ditangkap oleh SSH.
console.log(outputContent);
}

// Jalankan fungsi utama
main();
