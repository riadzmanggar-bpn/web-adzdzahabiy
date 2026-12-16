
// ========================================
// VERIFIKASI DOKUMEN
// QR CODE, DOCUMENT ID DAN SHA-256 PDF
// ========================================

const VERIFY_API_URL =
"https://script.google.com/macros/s/AKfycbxCRMDsIEMI2h4LVe-8F1Nb1NJaGZTIakiPpUKHxovcCz4B6mQWMpbKN_wkEEZFF5Ef-Q/exec";


let currentDocumentId = null;

document.addEventListener("DOMContentLoaded", function() {

    setupDocumentSearch();
    setupPDFVerification();
    setupQRTools();


    const panel = document.getElementById("documentVerifyPanel");

    // Hasil verifikasi belum ditampilkan
    if (panel) panel.hidden = true;

    // Periksa apakah halaman dibuka melalui QR Code
    const params = new URLSearchParams(window.location.search);
    const qrDocumentId = params.get("id");

    if (qrDocumentId) {
        verifyDocument(qrDocumentId);
    }

});


// ========================================
// 1. SETUP PENCARIAN DOKUMEN
// ========================================

function setupDocumentSearch() {

    const input = document.getElementById("documentSearchId");
    const button = document.getElementById("documentSearchButton");

    if (!input || !button) {
        console.warn("Elemen pencarian dokumen belum tersedia.");
        return;
    }

    button.addEventListener("click", function() {
        verifyDocument(input.value);
    });

    // Bisa tekan Enter untuk mencari
    input.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            verifyDocument(input.value);
        }

    });

}


// ========================================
// 2. NORMALISASI DOCUMENT ID
// ========================================

function normalizeDocumentId(value) {

    value = String(value || "").trim();

    if (!value) return "";

    // Jika pengguna memasukkan URL QR
    try {

        if (/^https?:\/\//i.test(value)) {

            const url = new URL(value);

            const id = url.searchParams.get("id");

            if (id) return id.trim();

        }

    } catch (error) {
        console.warn("Format URL tidak valid.");
    }

    // Jika pengguna memasukkan Document ID langsung
    return value;

}


// ========================================
// 3. VERIFIKASI IDENTITAS DOKUMEN
// ========================================

async function verifyDocument(inputValue) {

    const panel = document.getElementById("documentVerifyPanel");
    const searchButton = document.getElementById("documentSearchButton");
    const searchMessage = document.getElementById("documentSearchMessage");

    const documentId = normalizeDocumentId(inputValue);

    if (!documentId) {

        if (searchMessage) {
            searchMessage.textContent = "Silakan masukkan ID Dokumen.";
        }

        return;
    }

    // Hindari penggunaan ID lama jika pemeriksaan gagal
    currentDocumentId = null;

    // Reset hasil SHA-256 sebelumnya
    const pdfInput = document.getElementById("pdfFileInput");

    if (pdfInput) pdfInput.value = "";

    showPDFResult(
        "",
        "Belum dilakukan pemeriksaan."
    );

    if (panel) panel.hidden = false;

    if (searchButton) {
        searchButton.disabled = true;
        searchButton.textContent = "Memeriksa...";
    }

    if (searchMessage) {
        searchMessage.textContent = "";
    }

    setText("verificationStatus", "Memeriksa Dokumen");

    setText(
        "verificationMessage",
        "Sedang menghubungkan ke sistem verifikasi."
    );

    try {

        const url = VERIFY_API_URL
            + "?action=verify&id="
            + encodeURIComponent(documentId);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Gagal menghubungkan ke server verifikasi.");
        }

        const result = await response.json();

        console.log("Hasil verifikasi:", result);

        if (!result.success || !result.document) {
            throw new Error(
                result.message || "Dokumen tidak ditemukan."
            );
        }

        const doc = result.document;

        // Simpan ID hanya setelah dokumen berhasil ditemukan
        currentDocumentId = doc.id || documentId;

        // Tampilkan informasi dokumen
        setText("verifyDocumentId", doc.id);
        setText("verifySigner", doc.namaPenandatangan);
        setText("verifyPosition", doc.jabatan);
        setText("verifyCompany", doc.instansi);
        setText("verifyFileName", doc.namaFile);
        setText("verifyPageCount", doc.jumlahHalaman);
        setText("verifyIssueDate", formatDateTime(doc.tanggalTerbit));
        console.log("DATA TANGGAL TERBIT:", doc.tanggalTerbit);
        console.log("TIPE DATA:", typeof doc.tanggalTerbit);
        setText("verifyDocStatus", doc.status);

        setText("verificationStatus", "Dokumen Terdaftar");

        setText(
            "verificationMessage",
            "Dokumen berhasil ditemukan dan tercatat dalam database Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy."
        );

        if (searchMessage) {
            searchMessage.textContent = "Dokumen berhasil ditemukan.";
        }

    } catch (error) {

        console.error("Verifikasi gagal:", error);

        currentDocumentId = null;

        setText("verificationStatus", "Verifikasi Gagal");
        setText("verificationMessage", error.message);

        // Kosongkan informasi dokumen sebelumnya
        [
            "verifyDocumentId",
            "verifySigner",
            "verifyPosition",
            "verifyFileName",
            "verifyPageCount",
            "verifyIssueDate",
            "verifyDocStatus"
        ].forEach(id => setText(id, "-"));

        if (searchMessage) {
            searchMessage.textContent = error.message;
        }

    } finally {

        if (searchButton) {
            searchButton.disabled = false;
            searchButton.textContent = "Periksa Dokumen";
        }

    }

}


function formatDateTime(value) {
    if (!value) return "-";

    // Format dari Apps Script: 14/12/2026 6:26:46
    const match = String(value).match(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})$/
    );

    if (match) {
        const [, day, month, year, hour, minute, second] = match;

        const date = new Date(
            `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${hour.padStart(2, "0")}:${minute}:${second}+08:00`
        );

        return new Intl.DateTimeFormat("id-ID", {
            timeZone: "Asia/Makassar",
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        }).format(date) + " WITA";
    }

    // Fallback untuk format ISO atau format tanggal lainnya
    const date = new Date(value);

    if (isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Makassar",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).format(date) + " WITA";
}

// ========================================
// 4. SETUP UPLOAD PDF
// ========================================

function setupPDFVerification() {

    const input = document.getElementById("pdfFileInput");
    const button = document.getElementById("verifyPdfButton");

    if (!input || !button) {
        console.warn("Elemen upload PDF belum tersedia.");
        return;
    }

    button.addEventListener("click", verifyUploadedPDF);

}


// ========================================
// 5. VERIFIKASI SHA-256 PDF
// ========================================

async function verifyUploadedPDF() {

    const input = document.getElementById("pdfFileInput");
    const button = document.getElementById("verifyPdfButton");

    if (!currentDocumentId) {

        showPDFResult(
            "GAGAL",
            "Silakan verifikasi identitas dokumen terlebih dahulu."
        );

        return;
    }

    const file = input.files[0];

    if (!file) {
        showPDFResult(
            "PERHATIAN",
            "Silakan pilih file PDF terlebih dahulu."
        );
        return;
    }

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        showPDFResult("GAGAL", "File yang dipilih bukan PDF.");
        return;
    }

    if (file.size === 0) {
        showPDFResult("GAGAL", "File PDF kosong.");
        return;
    }

    if (file.size > 20 * 1024 * 1024) {
        showPDFResult("GAGAL", "Ukuran PDF maksimal 20 MB.");
        return;
    }

    button.disabled = true;
    button.textContent = "Memeriksa PDF...";

    showPDFResult(
        "PROSES",
        "Sedang menghitung SHA-256 PDF."
    );

    try {

        const arrayBuffer = await file.arrayBuffer();

        const header = new TextDecoder().decode(
            arrayBuffer.slice(0, 5)
        );

        if (header !== "%PDF-") {
            throw new Error("Struktur file PDF tidak valid.");
        }

        if (!window.crypto || !window.crypto.subtle) {
            throw new Error(
                "Browser tidak mendukung Web Crypto API atau koneksi tidak aman."
            );
        }

        const digest = await crypto.subtle.digest(
            "SHA-256",
            arrayBuffer
        );

        const hashArray = Array.from(new Uint8Array(digest));

        const uploadedHash = hashArray.map(
            byte => byte.toString(16).padStart(2, "0")
        ).join("");

        console.log("SHA-256 PDF:", uploadedHash);

        const url = VERIFY_API_URL
            + "?action=verifyHash"
            + "&id=" + encodeURIComponent(currentDocumentId)
            + "&hash=" + encodeURIComponent(uploadedHash);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Gagal menghubungkan ke server verifikasi hash.");
        }

        const result = await response.json();

        console.log("Hasil pemeriksaan SHA-256:", result);

        if (!result.success) {
            throw new Error(
                result.message || "Verifikasi hash gagal."
            );
        }

        if (result.valid === true) {

            showPDFResult(
                "VALID",
                "SHA-256 cocok. PDF identik dengan file yang didaftarkan."
            );

        } else {

            showPDFResult(
                "TIDAK VALID",
                "SHA-256 berbeda. PDF tidak identik dengan file yang didaftarkan."
            );

        }

    } catch (error) {

        console.error("Verifikasi SHA-256 gagal:", error);

        showPDFResult(
            "GAGAL",
            error.message || "Terjadi kesalahan saat verifikasi PDF."
        );

    } finally {

        button.disabled = false;
        button.textContent = "Verifikasi Keaslian PDF";

    }

}


// ========================================
// 6. TAMPILKAN HASIL SHA-256
// ========================================

function showPDFResult(status, message) {

    const resultBox = document.getElementById("pdfHashResult");

    setText("pdfHashStatus", status);
    setText("pdfHashMessage", message);

    if (!resultBox) return;

    resultBox.className = "";

    switch (status) {

        case "VALID":
            resultBox.classList.add("status-valid");
            break;

        case "TIDAK VALID":
            resultBox.classList.add("status-invalid");
            break;

        case "GAGAL":
            resultBox.classList.add("status-error");
            break;

        case "PERHATIAN":
            resultBox.classList.add("status-warning");
            break;

        case "PROSES":
            resultBox.classList.add("status-processing");
            break;

    }

}


// ========================================
// 7. FUNGSI BANTU
// ========================================

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "-";
    }

}


// ========================================
// 8. QR CODE SCANNER
// KAMERA, UPLOAD DAN PASTE
// ========================================

let qrScanner = null;
let qrScannerRunning = false;
let qrProcessing = false;


// ========================================
// SETUP QR TOOLS
// ========================================

function setupQRTools() {

    const startButton = document.getElementById("startQRScanner");
    const stopButton = document.getElementById("stopQRScanner");

    const uploadButton = document.getElementById("uploadQRButton");
    const imageInput = document.getElementById("qrImageInput");

    const pasteArea = document.getElementById("qrPasteArea");

    if (startButton) {
        startButton.addEventListener("click", startQRScanner);
    }

    if (stopButton) {
        stopButton.addEventListener("click", stopQRScanner);
    }

    if (uploadButton) {
        uploadButton.addEventListener("click", scanQRImage);
    }

    if (imageInput) {
        imageInput.addEventListener("change", function() {
            if (this.files.length) {
                scanQRImage();
            }
        });
    }

    if (pasteArea) {

        pasteArea.addEventListener("click", function() {
            this.focus();
        });

        pasteArea.addEventListener("paste", handleQRPaste);

    }

}


// ========================================
// 9. MULAI SCAN KAMERA
// ========================================

async function startQRScanner() {

    if (!window.Html5Qrcode) {

        alert("Library QR Scanner belum berhasil dimuat.");
        return;

    }

    const reader = document.getElementById("qr-reader");

    const startButton = document.getElementById("startQRScanner");
    const stopButton = document.getElementById("stopQRScanner");

    reader.style.display = "block";

    try {

        if (!qrScanner) {
            qrScanner = new Html5Qrcode("qr-reader");
        }

        startButton.disabled = true;

        await qrScanner.start(
            { facingMode: "environment" },

            {
                fps: 10,
                qrbox: {
                    width: 250,
                    height: 250
                },
                aspectRatio: 1
            },

            async function(decodedText) {

                if (qrProcessing) return;

                qrProcessing = true;

                await stopQRScanner();

                handleDecodedQR(decodedText);

            },

            function() {
                // Abaikan pesan saat QR belum terbaca.
            }

        );

        qrScannerRunning = true;

        startButton.hidden = true;
        stopButton.hidden = false;

    } catch (error) {

        console.error("Kamera gagal dibuka:", error);

        alert(
            "Tidak dapat membuka kamera. Periksa izin kamera browser."
        );

        reader.style.display = "none";

    } finally {

        startButton.disabled = false;

    }

}


// ========================================
// 10. STOP KAMERA
// ========================================

async function stopQRScanner() {

    const startButton = document.getElementById("startQRScanner");
    const stopButton = document.getElementById("stopQRScanner");

    if (qrScanner && qrScannerRunning) {

        try {

            await qrScanner.stop();

        } catch (error) {

            console.warn("Kamera sudah berhenti:", error);

        }

        qrScannerRunning = false;

    }

    const reader = document.getElementById("qr-reader");

    if (reader) {
        reader.style.display = "none";
    }

    if (startButton) startButton.hidden = false;
    if (stopButton) stopButton.hidden = true;

}


// ========================================
// 11. UPLOAD GAMBAR QR
// ========================================

async function scanQRImage() {

    const input = document.getElementById("qrImageInput");
    const button = document.getElementById("uploadQRButton");

    const file = input.files[0];

    if (!file) {

        alert("Silakan pilih gambar QR Code.");
        return;

    }

    if (!file.type.startsWith("image/")) {

        alert("File harus berupa gambar.");
        return;

    }

    if (!window.Html5Qrcode) {

        alert("Library QR Scanner belum tersedia.");
        return;

    }

    if (qrScannerRunning) {
        await stopQRScanner();
    }

    const reader = document.getElementById("qr-reader");

    reader.style.display = "block";

    button.disabled = true;
    button.textContent = "Membaca QR Code...";

    try {

        if (!qrScanner) {
            qrScanner = new Html5Qrcode("qr-reader");
        }

        const decodedText = await qrScanner.scanFile(file, true);

        handleDecodedQR(decodedText);

    } catch (error) {

        console.error("Gagal membaca QR:", error);

        alert(
            "QR Code tidak ditemukan dalam gambar. Pastikan gambar jelas dan QR tidak terpotong."
        );

    } finally {

        button.disabled = false;
        button.innerHTML =
            '<i class="bi bi-upload"></i> Baca QR dari Gambar';

        reader.style.display = "none";

        input.value = "";

    }

}


// ========================================
// 12. PASTE SCREENSHOT QR
// ========================================

async function handleQRPaste(event) {

    const items = event.clipboardData?.items;

    if (!items) return;

    for (const item of items) {

        if (item.type.startsWith("image/")) {

            event.preventDefault();

            const file = item.getAsFile();

            if (!file) return;

            const pasteMessage =
                document.getElementById("qrPasteMessage");

            if (pasteMessage) {
                pasteMessage.textContent = "Sedang membaca gambar QR...";
            }

            await scanPastedQR(file);

            return;

        }

    }

    const pasteMessage =
        document.getElementById("qrPasteMessage");

    if (pasteMessage) {
        pasteMessage.textContent =
            "Clipboard tidak berisi gambar. Silakan copy screenshot QR terlebih dahulu.";
    }

}


// ========================================
// 13. PROSES GAMBAR HASIL PASTE
// ========================================

async function scanPastedQR(file) {

    const reader = document.getElementById("qr-reader");

    reader.style.display = "block";

    try {

        if (qrScannerRunning) {
            await stopQRScanner();
        }

        if (!qrScanner) {
            qrScanner = new Html5Qrcode("qr-reader");
        }

        const decodedText = await qrScanner.scanFile(file, true);

        const pasteMessage =
            document.getElementById("qrPasteMessage");

        if (pasteMessage) {
            pasteMessage.textContent = "QR Code berhasil dibaca.";
        }

        handleDecodedQR(decodedText);

    } catch (error) {

        console.error("Paste QR gagal:", error);

        const pasteMessage =
            document.getElementById("qrPasteMessage");

        if (pasteMessage) {
            pasteMessage.textContent =
                "QR Code tidak ditemukan dalam screenshot.";
        }

    } finally {

        reader.style.display = "none";

    }

}


// ========================================
// 14. HASIL PEMBACAAN QR
// ========================================

function handleDecodedQR(decodedText) {

    console.log("QR Code terbaca:", decodedText);

    const documentId = normalizeDocumentId(decodedText);

    if (!documentId) {

        alert("ID Dokumen tidak ditemukan dalam QR Code.");

        qrProcessing = false;
        return;

    }

    // Isi juga kolom pencarian
    const input = document.getElementById("documentSearchId");

    if (input) {
        input.value = documentId;
    }

    // Jalankan mesin verifikasi yang sama
    Promise.resolve(verifyDocument(documentId))
        .finally(function() {
            qrProcessing = false;
        });

}

