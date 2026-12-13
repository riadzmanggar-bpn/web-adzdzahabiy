
// ========================================
// VERIFIKASI DOKUMEN MELALUI QR
// DAN SHA-256 PDF
// ========================================

const VERIFY_API_URL =
"https://script.google.com/macros/s/AKfycbxCRMDsIEMI2h4LVe-8F1Nb1NJaGZTIakiPpUKHxovcCz4B6mQWMpbKN_wkEEZFF5Ef-Q/exec";

let currentDocumentId = null;

document.addEventListener("DOMContentLoaded", function() {
    verifyDocument();
    setupPDFVerification();
});


// ========================================
// 1. VERIFIKASI IDENTITAS DOKUMEN (QR)
// ========================================

async function verifyDocument() {

    const params = new URLSearchParams(window.location.search);
    const documentId = params.get("id");

    const app = document.getElementById("ttdApp");
    const panel = document.getElementById("documentVerifyPanel");

    if (!documentId) return;

    currentDocumentId = documentId;

    if (app) app.hidden = true;
    if (panel) panel.hidden = false;

    setText("verificationStatus", "Memeriksa Dokumen");
    setText("verificationMessage", "Sedang menghubungkan ke sistem verifikasi.");

    try {

        const url = VERIFY_API_URL
            + "?action=verify&id="
            + encodeURIComponent(documentId);

        const response = await fetch(url);
        const result = await response.json();

        console.log("Hasil verifikasi:", result);

        if (!result.success || !result.document) {
            throw new Error(result.message || "Dokumen tidak ditemukan.");
        }

        const doc = result.document;

        setText("verifyDocumentId", doc.id);
        setText("verifySigner", doc.namaPenandatangan);
        setText("verifyPosition", doc.jabatan);
        setText("verifyFileName", doc.namaFile);
        setText("verifyPageCount", doc.jumlahHalaman);
        setText("verifyIssueDate", doc.tanggalTerbit);
        setText("verifyDocStatus", doc.status);

        setText("verificationStatus", "Dokumen Terdaftar");

        setText(
            "verificationMessage",
            "Dokumen berhasil diverifikasi dalam database Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy."
        );

    } catch (error) {

        console.error("Verifikasi gagal:", error);

        setText("verificationStatus", "Verifikasi Gagal");
        setText("verificationMessage", error.message);

    }
}


// ========================================
// 2. SETUP UPLOAD PDF
// ========================================

function setupPDFVerification() {

    const input = document.getElementById("pdfFileInput");
    const button = document.getElementById("verifyPdfButton");

    if (!input || !button) {
        console.warn("Elemen upload PDF belum tersedia di HTML.");
        return;
    }

    button.addEventListener("click", verifyUploadedPDF);

}


// ========================================
// 3. VERIFIKASI SHA-256 PDF
// ========================================

async function verifyUploadedPDF() {

    const input = document.getElementById("pdfFileInput");
    const button = document.getElementById("verifyPdfButton");

    if (!currentDocumentId) {
        showPDFResult(
            "GAGAL",
            "ID dokumen tidak ditemukan."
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

    // Validasi tipe dan ukuran file
    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        showPDFResult(
            "GAGAL",
            "File yang dipilih bukan PDF."
        );
        return;
    }

    if (file.size === 0) {
        showPDFResult("GAGAL", "File PDF kosong.");
        return;
    }

    if (file.size > 20 * 1024 * 1024) {
        showPDFResult(
            "GAGAL",
            "Ukuran PDF maksimal 20 MB."
        );
        return;
    }

    button.disabled = true;
    button.textContent = "Memeriksa PDF...";

    showPDFResult(
        "PROSES",
        "Sedang menghitung SHA-256 PDF."
    );

    try {

        // Baca file langsung di browser
        const arrayBuffer = await file.arrayBuffer();

        // Periksa signature PDF
        const header = new TextDecoder().decode(
            arrayBuffer.slice(0, 5)
        );

        if (header !== "%PDF-") {
            throw new Error("Struktur file PDF tidak valid.");
        }

        // Hitung SHA-256 menggunakan Web Crypto API
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error(
                "Browser tidak mendukung Web Crypto API atau koneksi tidak aman."
            );
        }

        const digest = await crypto.subtle.digest(
            "SHA-256",
            arrayBuffer
        );

        const hashArray = Array.from(
            new Uint8Array(digest)
        );

        const uploadedHash = hashArray.map(
            byte => byte.toString(16).padStart(2, "0")
        ).join("");

        console.log("SHA-256 PDF:", uploadedHash);

        // Kirim hash untuk dibandingkan dengan database
        const url = VERIFY_API_URL
            + "?action=verifyHash"
            + "&id=" + encodeURIComponent(currentDocumentId)
            + "&hash=" + encodeURIComponent(uploadedHash);

        const response = await fetch(url);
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
// 4. TAMPILKAN HASIL VERIFIKASI PDF
// ========================================


function showPDFResult(status, message) {

    const resultBox = document.getElementById("pdfHashResult");

    setText("pdfHashStatus", status);
    setText("pdfHashMessage", message);

    if (!resultBox) return;

    // Reset seluruh status sebelumnya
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
// 5. FUNGSI BANTU
// ========================================

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "-";
    }

}
