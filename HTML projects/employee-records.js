const storageKey = 'emp_data';
const unlockForm = document.getElementById('unlock-records');
const passphrase = document.getElementById('records-passphrase');
const confirmation = document.getElementById('confirm-passphrase');
const confirmationLabel = document.getElementById('confirm-passphrase-label');
const unlockButton = document.getElementById('unlock-button');
const fields = document.getElementById('formHolder');
const message = document.getElementById('records-status');
const table = document.getElementById('tt');
const entries = document.createElement('tbody');
table.append(entries);

let key;
let salt;
let storedValue;
let records = [];
let saving = false;

function decode(value) {
    return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

function encode(bytes) {
    const chunks = [];
    for (let position = 0; position < bytes.length; position += 16384) {
        chunks.push(String.fromCharCode(...bytes.subarray(position, position + 16384)));
    }
    return btoa(chunks.join(''));
}

async function deriveKey(password, keySalt) {
    const material = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt: keySalt, iterations: 600000 },
        material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
}

async function writeRecords(nextRecords, encryptionKey, keySalt, previousValue) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cleartext = new TextEncoder().encode(JSON.stringify(nextRecords));
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, encryptionKey, cleartext);
    const value = JSON.stringify({
        version: 1,
        salt: encode(keySalt),
        iv: encode(iv),
        ciphertext: encode(new Uint8Array(ciphertext)),
    });
    const commit = () => {
        if (localStorage.getItem(storageKey) !== previousValue) {
            throw new Error('Records changed in another tab. Reload to unlock the latest version.');
        }
        localStorage.setItem(storageKey, value);
    };

    if (navigator.locks) {
        await navigator.locks.request(storageKey, commit);
    } else {
        commit();
    }
    return value;
}

function setConfirmationRequired(required) {
    confirmationLabel.hidden = !required;
    confirmation.hidden = !required;
    confirmation.required = required;
    passphrase.autocomplete = required ? 'new-password' : 'current-password';
}

function renderRecords() {
    entries.replaceChildren();
    for (const record of records) {
        const row = entries.insertRow();
        for (const [index, value] of record.entries()) {
            const cell = row.insertCell();
            cell.style.width = ['15%', '35%', '20%', '30%'][index];
            cell.textContent = value;
        }

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'del_btn';
        button.setAttribute('aria-label', 'Delete employee');
        const icon = document.createElement('img');
        icon.src = 'https://img.icons8.com/ios/50/4a90e2/trash--v2.png';
        icon.alt = '';
        icon.style.width = '1rem';
        button.append(icon);
        button.addEventListener('click', () => updateRecords(records.filter(entry => entry !== record)));
        row.insertCell().append(button);
    }
}

async function updateRecords(nextRecords) {
    if (!key || saving) return false;
    saving = true;
    fields.disabled = true;
    try {
        storedValue = await writeRecords(nextRecords, key, salt, storedValue);
        records = nextRecords;
        renderRecords();
        message.textContent = '';
        return true;
    } catch (error) {
        message.textContent = error.message;
        return false;
    } finally {
        fields.disabled = false;
        saving = false;
    }
}

try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    setConfirmationRequired(Array.isArray(saved));
} catch {
    message.textContent = 'Saved records could not be read.';
}

unlockForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (unlockButton.disabled) return;
    if (!globalThis.crypto?.subtle) {
        message.textContent = 'Open this page from a secure browser context to unlock records.';
        return;
    }

    unlockButton.disabled = true;
    try {
        const previousValue = localStorage.getItem(storageKey);
        const saved = JSON.parse(previousValue || '[]');
        const legacy = Array.isArray(saved);
        setConfirmationRequired(legacy);
        if (legacy && (passphrase.value.length < 12 || passphrase.value !== confirmation.value)) {
            message.textContent = 'Choose and confirm a passphrase of at least 12 characters.';
            return;
        }
        if (!legacy && saved.version !== 1) {
            throw new Error('Saved records use an unknown format.');
        }

        const newSalt = legacy ? crypto.getRandomValues(new Uint8Array(16)) : decode(saved.salt);
        const newKey = await deriveKey(passphrase.value, newSalt);
        let unlockedRecords = saved;
        if (!legacy) {
            const cleartext = await crypto.subtle.decrypt(
                { name: 'AES-GCM', iv: decode(saved.iv) }, newKey, decode(saved.ciphertext)
            );
            unlockedRecords = JSON.parse(new TextDecoder().decode(cleartext));
        }
        if (!Array.isArray(unlockedRecords) || !unlockedRecords.every(record => Array.isArray(record) && record.length === 4)) {
            throw new Error('Saved records could not be read.');
        }

        storedValue = legacy ? await writeRecords(unlockedRecords, newKey, newSalt, previousValue) : previousValue;
        records = unlockedRecords;
        key = newKey;
        salt = newSalt;
        unlockForm.reset();
        unlockForm.hidden = true;
        fields.disabled = false;
        message.textContent = '';
        renderRecords();
    } catch {
        message.textContent = 'Could not unlock or save records. Check the passphrase and try again.';
    } finally {
        unlockButton.disabled = false;
    }
});

document.getElementById('add_btn').addEventListener('click', async () => {
    const name = document.getElementById('full_name');
    const contact = document.getElementById('contact_number');
    const email = document.getElementById('email_address');
    const id = records.reduce((max, [current]) => Math.max(max, Number(current) || 0), 0) + 1;
    if (await updateRecords([...records, [id, name.value, contact.value, email.value]])) {
        name.value = contact.value = email.value = '';
    }
});
